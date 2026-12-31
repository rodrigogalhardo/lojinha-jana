"""Login do painel por sessao em cookie (auth, design §9).

O cookie de sessao e assinado pelo SessionMiddleware (secret_key, ver main.py).
O login guarda apenas o id do usuario na sessao — nenhum dado sensivel vai para
o cookie. As rotas vivem sob /api/auth; /api/admin/** (protegido por
usuario_atual) chega nas proximas sub-fases.
"""
from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..db import get_session
from ..dependencias import usuario_atual
from ..models import Usuario
from ..schemas import LoginEntrada, UsuarioSaida
from ..seguranca import conferir_senha

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/login", response_model=UsuarioSaida)
async def login(
    dados: LoginEntrada,
    request: Request,
    sessao: AsyncSession = Depends(get_session),
) -> Usuario:
    """Autentica por e-mail+senha e abre a sessao (grava usuario_id no cookie).

    Usa UMA mensagem de erro para e-mail inexistente, senha errada ou usuario
    inativo (401 'credenciais invalidas'), de proposito, para nao revelar qual
    dos casos ocorreu. O e-mail e normalizado para minusculas antes da busca.
    """
    email = dados.email.strip().lower()
    usuario = await sessao.scalar(select(Usuario).where(Usuario.email == email))
    if (
        usuario is None
        or not usuario.ativo
        or not conferir_senha(usuario.senha_hash, dados.senha)
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="credenciais invalidas"
        )
    request.session["usuario_id"] = usuario.id
    return usuario


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
async def logout(request: Request) -> Response:
    """Encerra a sessao (limpa o cookie). Idempotente: sem sessao, segue 204."""
    request.session.clear()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/eu", response_model=UsuarioSaida)
async def eu(usuario: Usuario = Depends(usuario_atual)) -> Usuario:
    """Devolve o usuario atualmente logado (sem senha_hash)."""
    return usuario

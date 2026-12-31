"""Dependencias de autenticacao, compartilhadas pelas rotas protegidas.

A guarda `usuario_atual` le o id do usuario do cookie de sessao e entrega o
Usuario correspondente. E ela que as rotas /api/admin/** usarao nas proximas
sub-fases para exigir login.
"""
from fastapi import Depends, HTTPException, Request, status
from sqlalchemy.ext.asyncio import AsyncSession

from .db import get_session
from .models import Usuario


async def usuario_atual(
    request: Request,
    sessao: AsyncSession = Depends(get_session),
) -> Usuario:
    """Entrega o usuario logado a partir do cookie de sessao, ou levanta 401.

    Levanta 401 ('nao autenticado') em tres casos: sem id na sessao (sem cookie
    ou cookie invalido), usuario inexistente (apagado depois do login) ou usuario
    inativo (ativo=false). Assim uma conta desativada perde o acesso na hora.
    """
    usuario_id = request.session.get("usuario_id")
    if usuario_id is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="nao autenticado")
    usuario = await sessao.get(Usuario, usuario_id)
    if usuario is None or not usuario.ativo:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="nao autenticado")
    return usuario

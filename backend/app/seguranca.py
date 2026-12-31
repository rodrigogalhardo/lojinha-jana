"""Hash e verificacao de senha com argon2 (argon2-cffi).

argon2id e o algoritmo recomendado hoje para senhas: lento de proposito e
resistente a ataque por GPU. Um unico PasswordHasher de modulo guarda os
parametros de custo (padroes do argon2-cffi, suficientes para o volume do
painel). O hash guardado no banco e o encoding PHC do argon2 — ja inclui o sal
e os parametros no proprio texto, por isso cabe em VARCHAR(255).
"""
from argon2 import PasswordHasher
from argon2.exceptions import InvalidHash, VerifyMismatchError

_hasher = PasswordHasher()


def gerar_hash(senha: str) -> str:
    """Gera o hash PHC (argon2id) de uma senha em texto puro."""
    return _hasher.hash(senha)


def conferir_senha(hash_: str, senha: str) -> bool:
    """Confere a senha contra o hash. Retorna bool e NUNCA levanta excecao.

    Devolve False tanto para senha errada (VerifyMismatchError) quanto para hash
    invalido/vazio (InvalidHash), para o chamador poder tratar ambos os casos
    como um unico "nao bateu" — importante para o 401 generico do login.
    """
    try:
        return _hasher.verify(hash_, senha)
    except (VerifyMismatchError, InvalidHash):
        return False

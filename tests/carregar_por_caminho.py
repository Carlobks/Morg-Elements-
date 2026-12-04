"""Caminho da raiz do repositório, para os testes estáticos.

Veio do modelo do Morg-laws, que também traz `carregar` e `correr_como_script` para testar scripts pelo caminho.
Nenhum teste deste repositório as usava (achado A3 da auditoria); copie-as de volta do modelo se precisar.
"""

from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent

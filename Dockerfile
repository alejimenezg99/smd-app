# A fixed base image: uv 0.12.9 and Python 3.14 on Debian trixie.
FROM ghcr.io/astral-sh/uv:0.12.9-python3.14-trixie-slim

ENV UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    UV_PYTHON_DOWNLOADS=never \
    PYTHONUNBUFFERED=1 \
    PATH="/app/.venv/bin:$PATH"

WORKDIR /app

RUN groupadd --system app && useradd --system --gid app app

# Layer of the dependencies: it changes only when pyproject.toml or uv.lock
# change, so editing the code does not install everything again.
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project

# Layer of the code.
COPY README.md ./
COPY src ./src
RUN uv sync --frozen --no-dev

USER app
EXPOSE 8000
CMD ["fastapi", "run", "src/ledger/api.py", "--host", "0.0.0.0", "--port", "8000"]

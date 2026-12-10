# smd-app

Personal finance ledger for the command line: balances, spending and monthly reports from a CSV file.

## Run it

    uv run ledger balance
    uv run ledger spending

## Roadmap

- Monthly report of income and spending
- A database instead of a CSV file
- A web API and a dashboard

## Author

alejimenezg99

## Run it with Docker

The API, PostgreSQL and the web page start with one command.

    cp .env.example .env        # then choose your own POSTGRES_PASSWORD
    docker compose up --build

- Web page: http://localhost:8080
- API and its documentation: http://localhost:8000/docs
- The data lives in the Docker volume `pgdata`, so it survives `docker compose down`. Use `down -v` only to delete it.

Load the CSV into the database of the containers from your computer:

    DATABASE_URL=postgresql://ledger:<password>@localhost:5432/ledger uv run ledger import

Settings are read from environment variables: `DATABASE_URL` (default: a local SQLite file) and `CORS_ORIGINS` (origins allowed to call the API, separated by commas).

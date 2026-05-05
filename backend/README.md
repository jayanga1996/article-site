## Django backend (RDS + S3)

This folder is a separate Django REST backend for the Next.js frontend.

### Features
- **Roles**: `ADMIN` and `USER`
- **Admin can**: create/update/publish/unpublish/delete articles
- **Users can**: like, comment, and review articles
- **Storage**: Postgres (AWS RDS) + optional S3 media storage
- **Auth**: JWT (`/api/auth/token/`)

### Quick start (local)

Create a virtualenv, install deps, and run migrations.

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

cp .env.example .env
# edit DATABASE_URL etc

python manage.py makemigrations
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver 8000
```

### Seed sample posts

This creates a few published sample articles (with media URLs), plus likes, comments, and reviews:

```bash
python manage.py seed_sample
# or reset existing data first:
python manage.py seed_sample --reset
```

### Environment variables
Copy `.env.example` to `.env` and fill:

- **`DATABASE_URL`**: your AWS RDS Postgres URL, e.g.
  - `postgres://USER:PASSWORD@HOST:5432/DBNAME`
- **`CORS_ALLOWED_ORIGINS`**: include your Next.js origin:
  - `http://localhost:3000`

### AWS S3 setup (media uploads)
1. Create an S3 bucket
2. Create an IAM user with access to that bucket
3. Set in `.env`:
   - `DJANGO_USE_S3=1`
   - `AWS_ACCESS_KEY_ID=...`
   - `AWS_SECRET_ACCESS_KEY=...`
   - `AWS_STORAGE_BUCKET_NAME=...`
   - `AWS_S3_REGION_NAME=...`

### API endpoints (summary)

- **Auth**
  - `POST /api/auth/register/` `{username,email,password}`
  - `POST /api/auth/token/` `{username,password}` → access/refresh
  - `GET /api/auth/me/` (Bearer token)

- **Articles**
  - `GET /api/articles/` (published only)
  - `GET /api/articles/:id/`
  - `POST /api/articles/` (admin)
  - `PATCH /api/articles/:id/` (admin)
  - `POST /api/articles/:id/publish/` (admin)
  - `POST /api/articles/:id/unpublish/` (admin)
  - `DELETE /api/articles/:id/` (admin)

- **Likes**
  - `POST /api/likes/toggle/` `{article_id}` (auth)

- **Comments**
  - `GET /api/comments/?article=:id`
  - `POST /api/comments/` `{article, content}` (auth)
  - `DELETE /api/comments/:id/` (owner or admin)

- **Reviews**
  - `GET /api/reviews/?article=:id`
  - `POST /api/reviews/` `{article, rating, content}` (auth)
  - `PATCH /api/reviews/:id/` (owner)
  - `DELETE /api/reviews/:id/` (owner or admin)


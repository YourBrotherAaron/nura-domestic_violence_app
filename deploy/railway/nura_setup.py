# Runs before every API deploy (Railway pre-deploy). Safe to repeat: it only adds what is missing.
#  1. creates the tables from deploy/postgres/schema.sql when the database is empty
#  2. runs every backend/migrations/*.sql in name order (each one is written to be safe to repeat)
#  3. checks the evidence bucket and adds the demo account
import asyncio, glob, os, urllib.request

SCHEMA_URL = os.environ.get('NURA_SCHEMA_URL', 'https://raw.githubusercontent.com/YourBrotherAaron/nura-domestic_violence_app/dev/deploy/postgres/schema.sql')

async def schema():
    import asyncpg
    url = os.environ['DATABASE_URL'].replace('postgresql+asyncpg://', 'postgresql://')
    conn = await asyncpg.connect(url)
    try:
        if await conn.fetchval("select to_regclass('public.app_user')") is None:
            sql = urllib.request.urlopen(SCHEMA_URL, timeout=30).read().decode()
            await conn.execute(sql)
            print('[nura-setup] database tables created')
        else:
            print('[nura-setup] database tables already there')
        migrations = os.environ.get('NURA_MIGRATIONS_DIR', os.path.join(os.getcwd(), 'migrations'))
        for path in sorted(glob.glob(os.path.join(migrations, '*.sql'))):
            await conn.execute(open(path).read())
            print('[nura-setup] migration applied:', os.path.basename(path))
    finally:
        await conn.close()

def bucket():
    import boto3
    try:
        s3 = boto3.client('s3', endpoint_url=os.environ['MINIO_ENDPOINT'], aws_access_key_id=os.environ['MINIO_ACCESS_KEY'], aws_secret_access_key=os.environ['MINIO_SECRET_KEY'])
        s3.head_bucket(Bucket=os.environ['MINIO_BUCKET'])
        print('[nura-setup] evidence bucket reachable')
    except Exception as e:
        print('[nura-setup] WARNING evidence bucket not reachable:', e)

async def demo_user():
    import app.main  # registers every model
    from app.core.database import AsyncSessionLocal
    from app.models.schemas import UserCreate
    from app.services import auth
    async with AsyncSessionLocal() as s:
        try:
            await auth.register_user(s, UserCreate(first_name='Demo', last_name='Reviewer', email=os.environ.get('DEMO_EMAIL', 'demo@example.com'), password=os.environ.get('DEMO_PASSWORD', 'DemoPass123!')))
            print('[nura-setup] demo account created')
        except ValueError:
            print('[nura-setup] demo account already there')

asyncio.run(schema())
bucket()
asyncio.run(demo_user())

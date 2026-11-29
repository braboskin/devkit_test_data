import sqlite3

DB = r"X:/devkit_projects/projects/atlas/.secrets/atlas.db"
c = sqlite3.connect(DB)
print("tables", [r[0] for r in c.execute("select name from sqlite_master where type='table' and name like '%task%'")])
print("null_tasks", c.execute("select count(*) from tasks where sphere_id is null").fetchone()[0])
print("tasks", c.execute("select count(*) from tasks").fetchone()[0])
print("spheres", c.execute("select id,name from spheres").fetchall())
print(
    "null sample",
    c.execute(
        "select id,title,status,owner_id from tasks where sphere_id is null limit 20"
    ).fetchall(),
)
print("alembic", c.execute("select version_num from alembic_version").fetchall())

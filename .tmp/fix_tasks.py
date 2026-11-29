import sqlite3

DB = r"X:/devkit_projects/projects/atlas/.secrets/atlas.db"
conn = sqlite3.connect(DB)
cur = conn.cursor()

if cur.execute(
    "select name from sqlite_master where type='table' and name='_alembic_tmp_tasks'"
).fetchone():
    cur.execute("drop table _alembic_tmp_tasks")

cur.execute(
    """
    update tasks
    set sphere_id = (select projects.sphere_id from projects where projects.id = tasks.project_id)
    where sphere_id is null and project_id is not null
    """
)
cur.execute(
    """
    select spheres.id, count(tasks.id)
    from spheres left join tasks on tasks.sphere_id = spheres.id
    group by spheres.id order by count(tasks.id) desc, spheres.id
    """
)
rows = cur.fetchall()
if not rows:
    raise SystemExit("no spheres")
target = rows[0][0]
cur.execute(
    "update tasks set sphere_id = ? where sphere_id is null", (target,)
)
conn.commit()
print("target sphere", target)
print("remaining null", cur.execute("select count(*) from tasks where sphere_id is null").fetchone()[0])
print("distribution", cur.execute("select sphere_id, count(*) from tasks group by sphere_id order by sphere_id").fetchall())
conn.close()

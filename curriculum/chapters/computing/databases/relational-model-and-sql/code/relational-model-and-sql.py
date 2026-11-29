import sqlite3
from itertools import combinations

# 1. Relations as sets of tuples, and the relational algebra on them.
students = {("ada", "maths"), ("bob", "physics"), ("cy", "maths"), ("dee", "history")}       # (name, dept)
takes = {("ada", "db"), ("ada", "ml"), ("bob", "db"), ("cy", "os"), ("eve", "db")}           # (name, course)
select = lambda R, p: {t for t in R if p(t)}
project = lambda R, idx: {tuple(t[i] for i in idx) for t in R}
def join(R, S, i, j):                                        # equijoin R.i = S.j, keeping S's other columns
    return {r + tuple(v for k, v in enumerate(s) if k != j) for r in R for s in S if r[i] == s[j]}
maths_courses = project(join(select(students, lambda t: t[1] == "maths"), takes, 0, 0), [0, 2])
print("names and courses of maths students:", sorted(maths_courses))
print("students taking nothing (difference):", sorted(project(students, [0]) - project(takes, [0])))

# 2. The same in SQL, run by SQLite, with keys enforcing integrity.
db = sqlite3.connect(":memory:"); db.execute("PRAGMA foreign_keys = ON")
db.executescript("""
CREATE TABLE student (name TEXT PRIMARY KEY, dept TEXT NOT NULL);
CREATE TABLE takes (name TEXT REFERENCES student(name), course TEXT, PRIMARY KEY (name, course));
""")
db.executemany("INSERT INTO student VALUES (?, ?)", sorted(students))
db.executemany("INSERT INTO takes VALUES (?, ?)", sorted(t for t in takes if t[0] != "eve"))
try: db.execute("INSERT INTO takes VALUES ('eve', 'db')")
except sqlite3.IntegrityError as e: print("foreign key rejects eve:", e)
q = "SELECT s.name, t.course FROM student s JOIN takes t ON s.name = t.name WHERE s.dept = 'maths' ORDER BY 1, 2"
print("SQL:", db.execute(q).fetchall())
print("courses with their number of students:", db.execute(
    "SELECT course, COUNT(*) FROM takes GROUP BY course HAVING COUNT(*) >= 1 ORDER BY 2 DESC, 1").fetchall())
print("NULL is not equal to NULL:", db.execute("SELECT NULL = NULL, NULL IS NULL").fetchone())

# 3. Functional dependencies: attribute closure, candidate keys, and a BCNF decomposition.
def closure(X, F):
    X = set(X)
    while True:
        new = X | {b for lhs, rhs in F if set(lhs) <= X for b in rhs}
        if new == X: return X
        X = new
R = "SCTRG"     # Student, Course, Teacher, Room, Grade
F = [("C", "T"), ("T", "R"), ("SC", "G")]
keys = [K for n in range(1, len(R) + 1) for K in map("".join, combinations(R, n))
        if closure(K, F) == set(R) and not any(closure(K2, F) == set(R) for m in range(1, n) for K2 in map("".join, combinations(K, m)))]
print("closure of C:", "".join(sorted(closure("C", F))), "| candidate keys:", keys)
def bcnf(R, F):
    for lhs, _ in F:
        if set(lhs) <= set(R):
            X = closure(lhs, F) & set(R)
            if X != set(R) and X != set(lhs):                  # lhs is not a superkey of R: violation
                R1 = "".join(sorted(X)); R2 = "".join(sorted((set(R) - X) | set(lhs)))
                return bcnf(R1, F) + bcnf(R2, F)
    return [R]
print("BCNF decomposition of SCTRG:", bcnf(R, F))

# names and courses of maths students: [('ada', 'db'), ('ada', 'ml'), ('cy', 'os')]
# students taking nothing (difference): [('dee',)]
# foreign key rejects eve: FOREIGN KEY constraint failed
# SQL: [('ada', 'db'), ('ada', 'ml'), ('cy', 'os')]
# courses with their number of students: [('db', 2), ('ml', 1), ('os', 1)]
# NULL is not equal to NULL: (None, 1)
# closure of C: CRT | candidate keys: ['SC']
# BCNF decomposition of SCTRG: ['RT', 'CT', 'CGS']

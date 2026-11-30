# Groupify – Group Management Platform (ITPE3200 – Exam Project, Task 3)

Teachers create course sessions with groups, and students join them with a short join code.
The repository contains two independent sub-applications built on the same data model:

| Folder | Sub-application |
|---|---|
| `itpe3200/` | Subapp 1: ASP.NET Core MVC |
| `itpe3200.Tests/` | Unit tests for Subapp 1 (xUnit) |
| `subapp2/api/` | Subapp 2 backend: ASP.NET Core Web API |
| `subapp2/client/` | Subapp 2 frontend: React + TypeScript (Vite) |

## Group members

- mijit7782
- joskr6803
- kabak8529
- trand7816
- mango7778

## Requirements

- .NET 10 SDK (tested with 10.0.203), for both sub-applications
- Node.js (tested with v24.19.0), only for Subapp 2. Subapp 1 has no npm dependencies; Bootstrap and jQuery are included as static files in `wwwroot/lib`.
- Database: SQLite (`groups.db`), created with EF Core migrations. Each sub-application has its own database file.

## Subapp 1 (MVC)

From the repository root:

```bash
cd itpe3200
dotnet run
```

Open http://localhost:5227. The database is migrated and seeded with test data on startup.

### Running the unit tests

```bash
cd itpe3200.Tests
dotnet test
```

## Subapp 2 (API + React)

From the repository root:

```bash
cd subapp2/client
npm install
npm run dev
```

`npm run dev` starts both applications:

- React app: http://localhost:5173
- API: http://localhost:5234 (explore and test it in Scalar at http://localhost:5234/scalar/v1)

The database is migrated and seeded with the same test data on startup, so no `dotnet ef` command is needed.
`npm run build` runs ESLint, type-checks and builds the client.

## Logging in (both sub-applications)

**Teacher (demo account)**
- Email: `Teacher@123.com`
- Password: `Teacher!23`

The teacher account is created automatically on startup (see `DAL/IdentitySeed.cs`),
using the credentials in `appsettings.Development.json`.

**Students**
Students create their own account through **Register**. All registered users get the Student role.

### Why teachers are not registered
In a real system, teacher accounts would need to be verified (e.g. through the institution's login),
so teachers do not create their own accounts. For this project, one demo teacher is seeded instead.
The demo password is stored in `appsettings.Development.json` for easy access during grading;
a production system would store credentials as secrets.

### Authorization
Subapp 1 uses cookie authentication, following the course demo *Demo-ShopSecurity*. We extended it with
role-based authorization (Teacher/Student) using `[Authorize(Roles = "...")]`, following Microsoft Learn:
"Role-based authorization in ASP.NET Core" (accessed 18 Nov 2026).

Subapp 2 uses JWT bearer tokens, following *Demo-React-9* and *Demo-React-10*, with the same roles.
The API returns 401 without a valid token and 403 for the wrong role, and students can only open groups they are members of.

### Start over with a fresh database

On the first run, `groups.db` is created and seeded automatically. 
To reset the test data later, stop the app, delete `groups.db` (and `groups.db-shm` / `groups.db-wal` if they exist), and start the app again.

- Subapp 1: `itpe3200/groups.db`
- Subapp 2: `subapp2/api/groups.db`

## Test data

The same test data is seeded in both sub-applications. The sessions show different kinds of group activities: mandatory group work (the course sessions), lab exercises, voluntary study groups and introductory groups.

Course sessions:

| Session | Join code | Group assignment |
|---|---|---|
| ITPE3200 | `ABC123` | Students choose |
| DATA1700 | `XYZ789` | Students choose |
| DAPE1400 | `DEF456` | Students choose |
| Lab Exercises | `LAB321` | Random |
| Exam Study Groups | `STU654` | Students choose |
| Intro Week 2026 | `INT987` | Random |

Groups and members:

| Group | Session | Max size | Members |
|---|---|---|---|
| Gruppe1 | ITPE3200 | 4 | Emma Olsen, Ola Nordmann |
| Gruppe2 | ITPE3200 | 3 | Kari Nordmann, Per Hansen, Anne Larsen (full) |
| Gruppe3 | ITPE3200 | 5 | Jonas Berg |
| Gruppe4 | DATA1700 | 4 | Emma Olsen, Kari Nordmann, Sofie Dahl |
| Gruppe5 | DATA1700 | 4 | Ola Nordmann, Emil Strand |
| Gruppe6 | DAPE1400 | 5 | Per Hansen, Ingrid Lie |
| Lab group 1 | Lab Exercises | 4 | Ola Nordmann, Kari Nordmann, Sofie Dahl, Emil Strand (full) |
| Lab group 2 | Lab Exercises | 4 | Anne Larsen, Jonas Berg |
| Lab group 3 | Lab Exercises | 4 | – |
| Study group 1 | Exam Study Groups | 4 | Lukas Moen, Ingrid Lie, Nora Bakke |
| Study group 2 | Exam Study Groups | 4 | Per Hansen |
| Buddy group 1 | Intro Week 2026 | 5 | Nora Bakke, Henrik Solberg, Maja Eriksen |
| Buddy group 2 | Intro Week 2026 | 5 | Oskar Lund, Thea Haugen |
| Buddy group 3 | Intro Week 2026 | 5 | Filip Nilsen |

- Several students are in groups in different sessions (many-to-many), for example Ola, Kari and Per.
- To test joining, register a new student and use `INT987` (random assignment) or `STU654` (choose a group).

## Features

Both sub-applications:

- Create course sessions with a name, maximum group count and a random-assignment setting. A unique 6-character join code is generated automatically, and empty groups are created with the session.
- Full CRUD for course sessions, groups and students, with a confirmation page before anything is deleted. Deleting a student also deletes their user account.
- Search groups by group or session name and filter them by course session.
- Students join a session with its join code and either choose a group or are assigned randomly. A group cannot exceed its maximum size, and a student can only be in one group per session.
- Students see their groups on their home page and can leave a group; teachers can add and remove members.
- Many-to-many relationship between students and groups through the `GroupMember` join table.
- All database access goes through the repository (`DAL/CourseRepository.cs`) and is asynchronous.
- Validation on the client and the server, with error messages shown next to each field.
- Error handling and logging: all database operations are wrapped in try/catch and logged with ILogger/Serilog to the console and to `Logs/`.

Subapp 1 shows a friendly error page for unexpected errors. Subapp 2 sends every request through
`src/services/apiClient.ts`, which turns failed requests into readable messages shown with retry or log-in buttons.

## Sources

The project is based on Baifan Zhou's ITPE3200 course demos (OsloMet 2026, https://github.com/Baifan-Zhou/ITPE3200-26H):
the MyShop MVC demos for Subapp 1, and Demo-React-1 to Demo-React-10 for Subapp 2. The code follows the structure of the demos.

- Join code input (`wwwroot/css/site.css`, `.join-code-input`): technique based on
  Ana Tudor, [Input field with underline under each character](https://codepen.io/thebabydino/pen/mRrPwB)
  (CodePen, MIT license, accessed 14 Nov 2026).
- Fullscreen icon on the session card (`Views/Home/_SessionCard.cshtml`):
  [fullscreen](https://icons.getbootstrap.com/icons/fullscreen/) from Bootstrap Icons
  (MIT license, accessed 16 Nov 2026).
- Fullscreen join code view (`Views/Home/_SessionCard.cshtml`): based on the
  [fullscreen modal example](https://getbootstrap.com/docs/5.3/components/modal/#fullscreen-modal)
  in the Bootstrap 5.3 documentation (accessed 16 Nov 2026). Adapted with help from Claude (Anthropic).
- Light/dark mode toggle (`wwwroot/js/color-modes.js`, translated to React in Subapp 2): adapted from the
  [color mode toggler](https://getbootstrap.com/docs/5.3/customize/color-modes/) in the Bootstrap 5.3 docs
  (CC BY 3.0, accessed 17 Nov 2026). Simplified to light/dark only, with light as default.
- Progress bar in the join flow: Bootstrap 5.3 "Progress" component, https://getbootstrap.com/docs/5.3/components/progress/ (accessed 19 Nov 2026).
- Logo (`groupify-logo.svg` in `itpe3200/wwwroot/` and `subapp2/client/public/`): generated with Claude (Anthropic).

AI tools were used under human control during development. See Section 7 of the project documentation.

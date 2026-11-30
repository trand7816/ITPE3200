using itpe3200.Models;
using Microsoft.EntityFrameworkCore;

namespace itpe3200.DAL;

public static class DbInit
{
    public static void Seed(IApplicationBuilder app)
    {
        using var scope = app.ApplicationServices.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        //creates database and applies migrations
        db.Database.Migrate();

        // only add test data when the database is empty
        if (!db.CourseSessions.Any())
        {
            var itpe = new CourseSession { Name = "ITPE3200", JoinCode = "ABC123", MaxGroups = 3 };
            var data = new CourseSession { Name = "DATA1700", JoinCode = "XYZ789", MaxGroups = 2 };
            var dape = new CourseSession { Name = "DAPE1400", JoinCode = "DEF456", MaxGroups = 1 };
            db.CourseSessions.AddRange(itpe, data, dape);
            db.SaveChanges();


            var gruppe1 = new Group { Name = "Gruppe1", MaxSize = 4, CourseSessionId = itpe.Id };
            var gruppe2 = new Group { Name = "Gruppe2", MaxSize = 3, CourseSessionId = itpe.Id };
            var gruppe3 = new Group { Name = "Gruppe3", MaxSize = 5, CourseSessionId = itpe.Id };
            var gruppe4 = new Group { Name = "Gruppe4", MaxSize = 4, CourseSessionId = data.Id };
            var gruppe5 = new Group { Name = "Gruppe5", MaxSize = 4, CourseSessionId = data.Id };
            var gruppe6 = new Group { Name = "Gruppe6", MaxSize = 5, CourseSessionId = dape.Id };
            db.Groups.AddRange(gruppe1, gruppe2, gruppe3, gruppe4, gruppe5, gruppe6);
            db.SaveChanges();


            var emma = new Student { Name = "Emma Olsen" };
            var ola = new Student { Name = "Ola Nordmann" };
            var kari = new Student { Name = "Kari Nordmann" };
            var per = new Student { Name = "Per Hansen" };
            var anne = new Student { Name = "Anne Larsen" };
            var jonas = new Student { Name = "Jonas Berg" };
            var sofie = new Student { Name = "Sofie Dahl" };
            var emil = new Student { Name = "Emil Strand" };
            var ingrid = new Student { Name = "Ingrid Lie" };
            var lukas = new Student { Name = "Lukas Moen" };
            db.Students.AddRange(emma, ola, kari, per, anne, jonas, sofie, emil, ingrid, lukas);
            db.SaveChanges();


            var members = new List<GroupMember>
            {
                // ITPE3200
                new GroupMember { StudentId = emma.Id, GroupId = gruppe1.Id },
                new GroupMember { StudentId = ola.Id, GroupId = gruppe1.Id },
                new GroupMember { StudentId = kari.Id, GroupId = gruppe2.Id },
                new GroupMember { StudentId = per.Id, GroupId = gruppe2.Id },
                new GroupMember { StudentId = anne.Id, GroupId = gruppe2.Id },
                new GroupMember { StudentId = jonas.Id, GroupId = gruppe3.Id },

                // DATA1700
                new GroupMember { StudentId = emma.Id, GroupId = gruppe4.Id },
                new GroupMember { StudentId = kari.Id, GroupId = gruppe4.Id },
                new GroupMember { StudentId = sofie.Id, GroupId = gruppe4.Id },
                new GroupMember { StudentId = ola.Id, GroupId = gruppe5.Id },
                new GroupMember { StudentId = emil.Id, GroupId = gruppe5.Id },

                // DAPE1400
                new GroupMember { StudentId = per.Id, GroupId = gruppe6.Id },
                new GroupMember { StudentId = ingrid.Id, GroupId = gruppe6.Id },
            };
            db.GroupMembers.AddRange(members);
            db.SaveChanges();

            // Extra sessions for other kinds of group activities (lab exercises, voluntary study groups
            // and introductory groups), so the same process is shown for more than assignments.
            // Two of them use random assignment.
            var lab = new CourseSession { Name = "Lab Exercises", JoinCode = "LAB321", MaxGroups = 3, RandomAssignment = true };
            var study = new CourseSession { Name = "Exam Study Groups", JoinCode = "STU654", MaxGroups = 2, RandomAssignment = false };
            var intro = new CourseSession { Name = "Intro Week 2026", JoinCode = "INT987", MaxGroups = 3, RandomAssignment = true };
            db.CourseSessions.AddRange(lab, study, intro);
            db.SaveChanges();

            var lab1 = new Group { Name = "Lab group 1", MaxSize = 4, CourseSessionId = lab.Id };
            var lab2 = new Group { Name = "Lab group 2", MaxSize = 4, CourseSessionId = lab.Id };
            var lab3 = new Group { Name = "Lab group 3", MaxSize = 4, CourseSessionId = lab.Id };
            var study1 = new Group { Name = "Study group 1", MaxSize = 4, CourseSessionId = study.Id };
            var study2 = new Group { Name = "Study group 2", MaxSize = 4, CourseSessionId = study.Id };
            var buddy1 = new Group { Name = "Buddy group 1", MaxSize = 5, CourseSessionId = intro.Id };
            var buddy2 = new Group { Name = "Buddy group 2", MaxSize = 5, CourseSessionId = intro.Id };
            var buddy3 = new Group { Name = "Buddy group 3", MaxSize = 5, CourseSessionId = intro.Id };
            db.Groups.AddRange(lab1, lab2, lab3, study1, study2, buddy1, buddy2, buddy3);
            db.SaveChanges();


            var nora = new Student { Name = "Nora Bakke" };
            var henrik = new Student { Name = "Henrik Solberg" };
            var maja = new Student { Name = "Maja Eriksen" };
            var oskar = new Student { Name = "Oskar Lund" };
            var thea = new Student { Name = "Thea Haugen" };
            var filip = new Student { Name = "Filip Nilsen" };
            db.Students.AddRange(nora, henrik, maja, oskar, thea, filip);
            db.SaveChanges();

            // A student is in at most one group per session. Lab group 1 is full, Lab group 3 is still empty.
            var activityMembers = new List<GroupMember>
            {
                // Lab exercises
                new GroupMember { StudentId = ola.Id, GroupId = lab1.Id },
                new GroupMember { StudentId = kari.Id, GroupId = lab1.Id },
                new GroupMember { StudentId = sofie.Id, GroupId = lab1.Id },
                new GroupMember { StudentId = emil.Id, GroupId = lab1.Id },
                new GroupMember { StudentId = anne.Id, GroupId = lab2.Id },
                new GroupMember { StudentId = jonas.Id, GroupId = lab2.Id },

                // Exam study groups
                new GroupMember { StudentId = lukas.Id, GroupId = study1.Id },
                new GroupMember { StudentId = ingrid.Id, GroupId = study1.Id },
                new GroupMember { StudentId = nora.Id, GroupId = study1.Id },
                new GroupMember { StudentId = per.Id, GroupId = study2.Id },

                // Intro week 2026
                new GroupMember { StudentId = nora.Id, GroupId = buddy1.Id },
                new GroupMember { StudentId = henrik.Id, GroupId = buddy1.Id },
                new GroupMember { StudentId = maja.Id, GroupId = buddy1.Id },
                new GroupMember { StudentId = oskar.Id, GroupId = buddy2.Id },
                new GroupMember { StudentId = thea.Id, GroupId = buddy2.Id },
                new GroupMember { StudentId = filip.Id, GroupId = buddy3.Id },
            };
            db.GroupMembers.AddRange(activityMembers);
            db.SaveChanges();
        }
    }
}

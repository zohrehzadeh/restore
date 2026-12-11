var builder = DistributedApplication.CreateBuilder(args);

var postgres = builder.AddPostgres("postgres", port: 32772)
    .WithHostPort(32772)
    .WithDataVolume()          // persists data between runs
    .WithPgAdmin();            // optional: pgAdmin UI in the dashboard

var db = postgres.AddDatabase("ecommercedb");

builder.AddProject<Projects.API>("api")
    .WithReference(db)
    .WaitFor(db);

builder.Build().Run();
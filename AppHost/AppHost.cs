var builder = DistributedApplication.CreateBuilder(args);

var postgres = builder.AddPostgres("postgres")
    .WithLifetime(ContainerLifetime.Persistent)
    .WithHostPort(32772)
    .WithDataVolume()          // persists data between runs
    .WithPgAdmin();            // optional: pgAdmin UI in the dashboard

var db = postgres.AddDatabase("ecommercedb");

builder.AddDotnetProject("api", "../src/API/API.csproj")
    .WithReference(db)
    .WaitFor(db);

builder.Build().Run();
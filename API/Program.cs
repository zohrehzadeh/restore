using API.Data;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddControllers();
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi

builder.AddServiceDefaults();
builder.AddNpgsqlDbContext<StoreContext>("ecommercedb");
var app = builder.Build();

// Configure the HTTP request pipeline.


app.MapControllers();
DbInitializer.Initialize(app);

app.Run();

using ProjectManagementSystem.Api.Data;
using ProjectManagementSystem.Api.Models;
using System.Security.Cryptography;
using System.Text;

namespace ProjectManagementSystem.Api.Helpers
{
    public static class SeedData
    {
        public static void SeedAdmin(AppDbContext context)
        {
            if (!context.Users.Any(u => u.Role == "Admin"))
            {
                CreatePasswordHash("Admin@123", out byte[] passwordHash, out byte[] passwordSalt);

                var admin = new User
                {
                    Username = "admin",
                    Email = "admin@example.com",
                    PasswordHash = passwordHash,
                    PasswordSalt = passwordSalt,
                    Role = "Admin",
                    IsActive = true
                };

                context.Users.Add(admin);
                context.SaveChanges();
            }
        }

        private static void CreatePasswordHash(string password, out byte[] passwordHash, out byte[] passwordSalt)
        {
            using (var hmac = new HMACSHA512())
            {
                passwordSalt = hmac.Key;
                passwordHash = hmac.ComputeHash(Encoding.UTF8.GetBytes(password));
            }
        }
    }
}

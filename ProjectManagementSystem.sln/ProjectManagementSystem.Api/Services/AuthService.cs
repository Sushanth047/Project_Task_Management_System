using ProjectManagementSystem.Api.Models;
using ProjectManagementSystem.Api.Repositories;
using ProjectManagementSystem.Api.DTOs;
using System.Security.Cryptography;
using System.Text;

namespace ProjectManagementSystem.Api.Services
{
    public class AuthService : IAuthService
    {
        private readonly IUserRepository _userRepo;
        private readonly IJwtService _jwtService;

        public AuthService(IUserRepository userRepo, IJwtService jwtService)
        {
            _userRepo = userRepo;
            _jwtService = jwtService;
        }

        public async Task<(bool Success, string? Message)> RegisterAsync(UserRegisterDto request)
        {
            var exists = await _userRepo.FindAsync(u => u.Username == request.Username);
            if (exists.Any())
                return (false, "Username already exists.");

            CreatePasswordHash(request.Password, out byte[] passwordHash, out byte[] passwordSalt);

            var user = new User
            {
                Username = request.Username,
                Email = request.Email,
                PasswordHash = passwordHash,
                PasswordSalt = passwordSalt,
                Role = request.Role
            };

            await _userRepo.AddAsync(user);
            await _userRepo.SaveChangesAsync();

            return (true, "User Registered Successfully");
        }

        public async Task<(bool Success, string? Token, string? Role, string? Message)> LoginAsync(UserLoginDto request)
        {
            var users = await _userRepo.FindAsync(u => u.Username == request.Username);
            var user = users.FirstOrDefault();
            if (user == null)
                return (false, null, null, "User not found.");

            if (!VerifyPasswordHash(request.Password, user.PasswordHash, user.PasswordSalt))
                return (false, null, null, "Invalid password.");

            var token = _jwtService.GenerateToken(user);
            return (true, token, user.Role, null);
        }

        // helpers
        private void CreatePasswordHash(string password, out byte[] passwordHash, out byte[] passwordSalt)
        {
            using var hmac = new HMACSHA512();
            passwordSalt = hmac.Key;
            passwordHash = hmac.ComputeHash(Encoding.UTF8.GetBytes(password));
        }

        private bool VerifyPasswordHash(string password, byte[] storedHash, byte[] storedSalt)
        {
            using var hmac = new HMACSHA512(storedSalt);
            var computedHash = hmac.ComputeHash(Encoding.UTF8.GetBytes(password));
            return computedHash.SequenceEqual(storedHash);
        }
    }
}

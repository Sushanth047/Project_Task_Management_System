using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;
using Moq;
using Xunit;
using ProjectManagementSystem.Api.Services;
using ProjectManagementSystem.Api.Repositories;
using ProjectManagementSystem.Api.DTOs;
using ProjectManagementSystem.Api.Models;

namespace ProjectManagementSystem.Tests.Services
{
    public class AuthServiceTests
    {
        private static void CreatePasswordHashForTest(string password, out byte[] passwordHash, out byte[] passwordSalt)
        {
            using var hmac = new HMACSHA512();
            passwordSalt = hmac.Key;
            passwordHash = hmac.ComputeHash(Encoding.UTF8.GetBytes(password));
        }

        [Fact]
        public async Task RegisterAsync_ReturnsFalse_WhenUsernameExists()
        {
            var mockUserRepo = new Mock<IUserRepository>();
            var mockJwt = new Mock<IJwtService>();

            mockUserRepo.Setup(r => r.FindAsync(It.IsAny<System.Linq.Expressions.Expression<Func<User, bool>>>()))
                        .ReturnsAsync(new List<User> { new User { Username = "exists" } });

            var service = new AuthService(mockUserRepo.Object, mockJwt.Object);

            var request = new UserRegisterDto
            {
                Username = "exists",
                Email = "e@mail.com",
                Password = "P@ssw0rd",
                Role = "User"
            };

            var (success, message) = await service.RegisterAsync(request);

            Assert.False(success);
            Assert.Equal("Username already exists.", message);
            mockUserRepo.Verify(r => r.AddAsync(It.IsAny<User>()), Times.Never);
            mockUserRepo.Verify(r => r.SaveChangesAsync(), Times.Never);
        }

        [Fact]
        public async Task RegisterAsync_CreatesUser_WhenUsernameDoesNotExist()
        {
            var mockUserRepo = new Mock<IUserRepository>();
            var mockJwt = new Mock<IJwtService>();

            mockUserRepo.Setup(r => r.FindAsync(It.IsAny<System.Linq.Expressions.Expression<Func<User, bool>>>()))
                        .ReturnsAsync(new List<User>());

            User addedUser = null;
            mockUserRepo.Setup(r => r.AddAsync(It.IsAny<User>()))
                        .Callback<User>(u => addedUser = u)
                        .Returns(Task.CompletedTask);

            mockUserRepo.Setup(r => r.SaveChangesAsync()).Returns(Task.CompletedTask);

            var service = new AuthService(mockUserRepo.Object, mockJwt.Object);

            var request = new UserRegisterDto
            {
                Username = "newuser",
                Email = "new@x.com",
                Password = "MyPass123",
                Role = "User"
            };

            var (success, message) = await service.RegisterAsync(request);

            Assert.True(success);
            Assert.Equal("User Registered Successfully", message);
            Assert.NotNull(addedUser);
            Assert.Equal("newuser", addedUser.Username);
            Assert.Equal("new@x.com", addedUser.Email);
            Assert.Equal("User", addedUser.Role);
            Assert.NotNull(addedUser.PasswordHash);
            Assert.NotNull(addedUser.PasswordSalt);
            mockUserRepo.Verify(r => r.AddAsync(It.IsAny<User>()), Times.Once);
            mockUserRepo.Verify(r => r.SaveChangesAsync(), Times.Once);
        }

        [Fact]
        public async Task LoginAsync_ReturnsFailure_WhenUserNotFound()
        {
            var mockUserRepo = new Mock<IUserRepository>();
            var mockJwt = new Mock<IJwtService>();

            mockUserRepo.Setup(r => r.FindAsync(It.IsAny<System.Linq.Expressions.Expression<Func<User, bool>>>()))
                        .ReturnsAsync(new List<User>());

            var service = new AuthService(mockUserRepo.Object, mockJwt.Object);

            var request = new UserLoginDto { Username = "nouser", Password = "x" };

            var (success, token, role, message) = await service.LoginAsync(request);

            Assert.False(success);
            Assert.Equal("User not found.", message);
            Assert.Null(token);
            Assert.Null(role);
        }

        [Fact]
        public async Task LoginAsync_ReturnsFailure_WhenPasswordIncorrect()
        {
            var mockUserRepo = new Mock<IUserRepository>();
            var mockJwt = new Mock<IJwtService>();

            CreatePasswordHashForTest("correct-password", out var hash, out var salt);
            var user = new User
            {
                Id = 1,
                Username = "testuser",
                PasswordHash = hash,
                PasswordSalt = salt,
                Role = "User",
                Email = "t@t.com"
            };

            mockUserRepo.Setup(r => r.FindAsync(It.IsAny<System.Linq.Expressions.Expression<Func<User, bool>>>()))
                        .ReturnsAsync(new List<User> { user });

            var service = new AuthService(mockUserRepo.Object, mockJwt.Object);

            var request = new UserLoginDto { Username = "testuser", Password = "wrong-password" };

            var (success, token, role, message) = await service.LoginAsync(request);

            Assert.False(success);
            Assert.Equal("Invalid password.", message);
            Assert.Null(token);
            Assert.Null(role);
        }

        [Fact]
        public async Task LoginAsync_ReturnsToken_WhenCredentialsCorrect()
        {
            var mockUserRepo = new Mock<IUserRepository>();
            var mockJwt = new Mock<IJwtService>();

            var plain = "SuperSecret";
            CreatePasswordHashForTest(plain, out var hash, out var salt);

            var user = new User
            {
                Id = 2,
                Username = "okuser",
                PasswordHash = hash,
                PasswordSalt = salt,
                Role = "Admin",
                Email = "ok@x.com"
            };

            mockUserRepo.Setup(r => r.FindAsync(It.IsAny<System.Linq.Expressions.Expression<Func<User, bool>>>()))
                        .ReturnsAsync(new List<User> { user });

            mockJwt.Setup(j => j.GenerateToken(It.Is<User>(u => u.Username == "okuser")))
                   .Returns("FAKE_TOKEN");

            var service = new AuthService(mockUserRepo.Object, mockJwt.Object);

            var request = new UserLoginDto { Username = "okuser", Password = plain };

            var (success, token, role, message) = await service.LoginAsync(request);

            Assert.True(success);
            Assert.Equal("FAKE_TOKEN", token);
            Assert.Equal("Admin", role);
            Assert.Null(message);
        }
    }
}

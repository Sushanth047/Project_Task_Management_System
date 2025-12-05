using ProjectManagementSystem.Api.Models;

namespace ProjectManagementSystem.Api.Services
{
    public interface IJwtService
    {
        string GenerateToken(User user);
    }
}

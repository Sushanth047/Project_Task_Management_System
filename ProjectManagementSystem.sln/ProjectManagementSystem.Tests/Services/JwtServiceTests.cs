using Microsoft.Extensions.Configuration;
using ProjectManagementSystem.Api.Models;
using ProjectManagementSystem.Api.Services;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Xunit;

public class JwtServiceTests
{
    private readonly JwtService _jwtService;

    public JwtServiceTests()
    {
        var mySettings = new Dictionary<string, string>
        {
            {"Jwt:Key", "ThisIsASuperSuperSecretKeyForTesting12345678"},
            {"Jwt:Issuer", "TestIssuer"},
            {"Jwt:Audience", "TestAudience"}
        };

        IConfiguration configuration = new ConfigurationBuilder()
            .AddInMemoryCollection(mySettings)
            .Build();
        _jwtService = new JwtService(configuration);
    }

    [Fact]
    public void GenerateToken_ShouldReturnValidToken()
    {
        var user = new User
        {
            Id = 1,
            Username = "sushanth",
            Role = "Admin"
        };

        var token = _jwtService.GenerateToken(user);

        Assert.NotNull(token);

        var handler = new JwtSecurityTokenHandler();
        var jwtToken = handler.ReadJwtToken(token);

        Assert.Equal("sushanth", jwtToken.Claims.First(c => c.Type == ClaimTypes.Name).Value);
        Assert.Equal("Admin", jwtToken.Claims.First(c => c.Type == ClaimTypes.Role).Value);
        Assert.Equal("TestIssuer", jwtToken.Issuer);
        Assert.Equal("TestAudience", jwtToken.Audiences.First());
        Assert.Equal("1", jwtToken.Claims.First(c => c.Type == ClaimTypes.NameIdentifier).Value);
    }
}

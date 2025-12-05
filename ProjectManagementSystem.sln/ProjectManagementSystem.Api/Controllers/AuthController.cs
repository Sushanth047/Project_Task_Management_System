using Microsoft.AspNetCore.Mvc;
using ProjectManagementSystem.Api.DTOs;
using ProjectManagementSystem.Api.Services;

namespace ProjectManagementSystem.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;
        public AuthController(IAuthService authService)
        {
            _authService = authService;
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register(UserRegisterDto request)
        {
            var (success, message) = await _authService.RegisterAsync(request);
            if (!success) return BadRequest(message);
            return Ok(message);
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login(UserLoginDto request)
        {
            var (success, token, role, message) = await _authService.LoginAsync(request);
            if (!success) return BadRequest(message);

            return Ok(new { Token = token, Role = role });
        }
    }
}

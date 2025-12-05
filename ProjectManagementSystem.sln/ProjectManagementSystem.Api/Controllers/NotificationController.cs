using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ProjectManagementSystem.Api.Services;
using System.Security.Claims;

namespace ProjectManagementSystem.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class NotificationsController : ControllerBase
    {
        private readonly INotificationService _notificationService;

        public NotificationsController(INotificationService notificationService)
        {
            _notificationService = notificationService;
        }

        private int GetUserId()
        {
            var idClaim =
                User.FindFirst(ClaimTypes.NameIdentifier)?.Value ??
                User.FindFirst("id")?.Value ??
                User.FindFirst("sub")?.Value;

            if (idClaim == null)
                throw new Exception("User ID claim not found in JWT.");

            return int.Parse(idClaim);
        }


        // GET: api/notifications
        [HttpGet]
        public async Task<IActionResult> GetMyNotifications()
        {
            int userId = GetUserId();
            var notifications = await _notificationService.GetNotificationsAsync(userId);
            return Ok(notifications);
        }

        // PUT: api/notifications/5/mark-read
        [HttpPut("{id}/mark-read")]
        public async Task<IActionResult> MarkAsRead(int id)
        {
            int userId = GetUserId();
            var result = await _notificationService.MarkAsReadAsync(id, userId);

            if (!result) return NotFound();
            return Ok(new { message = "Marked as read" });
        }

        // DELETE: api/notifications/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            int userId = GetUserId();
            var result = await _notificationService.DeleteAsync(id, userId);

            if (!result) return NotFound();
            return Ok(new { message = "Notification deleted" });
        }
    }
}

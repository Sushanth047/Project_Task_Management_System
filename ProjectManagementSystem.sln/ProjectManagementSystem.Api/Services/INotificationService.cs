using ProjectManagementSystem.Api.DTOs;

namespace ProjectManagementSystem.Api.Services
{
    public interface INotificationService
    {
        Task CreateNotificationAsync(int userId, string message);
        Task<List<NotificationDto>> GetNotificationsAsync(int userId);
        Task<bool> MarkAsReadAsync(int notificationId, int userId);
        Task<bool> DeleteAsync(int notificationId, int userId);
    }
}

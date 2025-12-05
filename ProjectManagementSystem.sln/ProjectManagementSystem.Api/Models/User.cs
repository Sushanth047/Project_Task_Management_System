using System.ComponentModel.DataAnnotations;

namespace ProjectManagementSystem.Api.Models
{
    public class User
    {
        public int Id { get; set; }

        [Required]
        public string? Username { get; set; } = string.Empty;
        [Required]
        public string Email { get; set; } = string.Empty;
        public byte[] PasswordHash { get; set; }

        [Required]
        public byte[] PasswordSalt { get; set; }

        public string Role { get; set; } = "User";

        public bool IsActive { get; set; } = true;

        public ICollection<TaskItem> Tasks { get; set; }
        public ICollection<Notification> Notifications { get; set; }


    }
}

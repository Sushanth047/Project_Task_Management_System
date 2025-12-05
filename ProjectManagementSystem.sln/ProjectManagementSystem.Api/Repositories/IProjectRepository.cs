using ProjectManagementSystem.Api.Models;

namespace ProjectManagementSystem.Api.Repositories
{
    public interface IProjectRepository : IGenericRepository<Project>
    {
        Task<IEnumerable<Project>> GetAllWithDetailsAsync();
        Task<Project?> GetByIdWithDetailsAsync(int id);
        Task<IEnumerable<Project>> GetByAssignedUserIdAsync(int userId);
        Task<IEnumerable<Project>> GetByOwnerIdAsync(int ownerId);
    }
}

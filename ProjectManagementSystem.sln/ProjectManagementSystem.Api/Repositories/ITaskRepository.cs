using ProjectManagementSystem.Api.Models;

namespace ProjectManagementSystem.Api.Repositories
{
    public interface ITaskRepository : IGenericRepository<TaskItem>
    {
        Task<IEnumerable<TaskItem>> GetAllWithDetailsAsync();
        Task<TaskItem?> GetByIdWithDetailsAsync(int id);

        Task<List<TaskDependency>> GetDependenciesAsync(int taskId);
        Task<List<TaskDependency>> GetReverseDependenciesAsync(int dependsOnTaskId);

        Task<IEnumerable<TaskItem>> GetByProjectIdWithDetailsAsync(int projectId);
        Task<IEnumerable<TaskItem>> GetByAssignedToIdAsync(int userId);
        Task<bool> DependencyExistsAsync(int taskId, int dependsOnTaskId);

        Task<IEnumerable<TaskDependency>> GetDependenciesByTaskIdsAsync(IEnumerable<int> taskIds);
        Task RemoveDependenciesAsync(IEnumerable<TaskDependency> deps);
    }
}

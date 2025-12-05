using Microsoft.EntityFrameworkCore;
using ProjectManagementSystem.Api.Data;
using ProjectManagementSystem.Api.Models;

namespace ProjectManagementSystem.Api.Repositories
{
    public class TaskRepository : GenericRepository<TaskItem>, ITaskRepository
    {
        public TaskRepository(AppDbContext context) : base(context) { }

        public async Task<IEnumerable<TaskItem>> GetAllWithDetailsAsync()
        {
            return await _dbSet
                .Include(t => t.Project)
                .Include(t => t.AssignedTo)
                .Include(t => t.Dependencies)
                    .ThenInclude(d => d.DependsOnTask)
                .Include(t => t.BlockedBy)
                    .ThenInclude(d => d.Task)
                .ToListAsync();
        }

        public async Task<TaskItem?> GetByIdWithDetailsAsync(int id)
        {
            return await _dbSet
                .Include(t => t.Project)
                .Include(t => t.AssignedTo)
                .Include(t => t.Dependencies)
                    .ThenInclude(d => d.DependsOnTask)
                .Include(t => t.BlockedBy)
                    .ThenInclude(d => d.Task)
                .FirstOrDefaultAsync(t => t.Id == id);
        }

        public async Task<IEnumerable<TaskItem>> GetByProjectIdWithDetailsAsync(int projectId)
        {
            return await _dbSet
                .Where(t => t.ProjectId == projectId)
                .Include(t => t.Project)
                .Include(t => t.AssignedTo)
                .Include(t => t.Dependencies)
                    .ThenInclude(d => d.DependsOnTask)
                .Include(t => t.BlockedBy)
                .ToListAsync();
        }

        public async Task<IEnumerable<TaskItem>> GetByAssignedToIdAsync(int userId)
        {
            return await _dbSet
                .Where(t => t.AssignedToId == userId)
                .Include(t => t.Project)
                .Include(t => t.AssignedTo)
                .Include(t => t.Dependencies)
                    .ThenInclude(d => d.DependsOnTask)
                .Include(t => t.BlockedBy)
                .ToListAsync();
        }

        public async Task<bool> DependencyExistsAsync(int taskId, int dependsOnTaskId)
        {
            return await _context.TaskDependencies
                .AnyAsync(td => td.TaskId == taskId && td.DependsOnTaskId == dependsOnTaskId);
        }

        public async Task<List<TaskDependency>> GetDependenciesAsync(int taskId)
        {
            return await _context.TaskDependencies
                .Where(d => d.TaskId == taskId)
                .ToListAsync();
        }

        public async Task<List<TaskDependency>> GetReverseDependenciesAsync(int dependsOnTaskId)
        {
            return await _context.TaskDependencies
                .Where(d => d.DependsOnTaskId == dependsOnTaskId)
                .ToListAsync();
        }

        public async Task<IEnumerable<TaskDependency>> GetDependenciesByTaskIdsAsync(IEnumerable<int> taskIds)
        {
            return await _context.TaskDependencies
                .Where(td => taskIds.Contains(td.TaskId) || taskIds.Contains(td.DependsOnTaskId))
                .ToListAsync();
        }

        public async Task RemoveDependenciesAsync(IEnumerable<TaskDependency> deps)
        {
            _context.TaskDependencies.RemoveRange(deps);
            await _context.SaveChangesAsync();
        }
    }
}

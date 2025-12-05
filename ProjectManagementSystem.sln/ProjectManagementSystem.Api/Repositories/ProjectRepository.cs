using Microsoft.EntityFrameworkCore;
using ProjectManagementSystem.Api.Data;
using ProjectManagementSystem.Api.Models;

namespace ProjectManagementSystem.Api.Repositories
{
    public class ProjectRepository : GenericRepository<Project>, IProjectRepository
    {
        public ProjectRepository(AppDbContext context) : base(context) { }

        public async Task<IEnumerable<Project>> GetAllWithDetailsAsync()
        {
            return await _dbSet
                .Include(p => p.Owner)
                .Include(p => p.AssignedUser)
                .Include(p => p.Tasks)
                    .ThenInclude(t => t.AssignedTo)
                .ToListAsync();
        }

        public async Task<Project?> GetByIdWithDetailsAsync(int id)
        {
            return await _dbSet
                .Include(p => p.Owner)
                .Include(p => p.AssignedUser)
                .Include(p => p.Tasks)
                    .ThenInclude(t => t.AssignedTo)
                .FirstOrDefaultAsync(p => p.Id == id);
        }

        public async Task<IEnumerable<Project>> GetByAssignedUserIdAsync(int userId)
        {
            return await _dbSet
                .Where(p => p.AssignedUserId == userId)
                .Include(p => p.Owner)
                .Include(p => p.Tasks)
                .ToListAsync();
        }

        public async Task<IEnumerable<Project>> GetByOwnerIdAsync(int ownerId)
        {
            return await _dbSet
                .Where(p => p.OwnerId == ownerId)
                .Include(p => p.Owner)
                .Include(p => p.Tasks)
                .ToListAsync();
        }
    }
}

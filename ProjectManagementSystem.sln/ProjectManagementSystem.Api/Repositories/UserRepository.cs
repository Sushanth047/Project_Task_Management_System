using Microsoft.EntityFrameworkCore;
using ProjectManagementSystem.Api.Data;
using ProjectManagementSystem.Api.Models;

namespace ProjectManagementSystem.Api.Repositories
{
    public class UserRepository : GenericRepository<User>, IUserRepository
    {
        public UserRepository(AppDbContext context) : base(context) { }

        public async Task<User?> GetByUsernameAsync(string username)
        {
            return await _dbSet.FirstOrDefaultAsync(u => u.Username == username);
        }

        public async Task<User?> GetByIdWithRelationsAsync(int id)
        {
            return await _dbSet
                .Include(u => u.Notifications)
                .Include(u => u.Tasks)
                .FirstOrDefaultAsync(u => u.Id == id);
        }
    }
}

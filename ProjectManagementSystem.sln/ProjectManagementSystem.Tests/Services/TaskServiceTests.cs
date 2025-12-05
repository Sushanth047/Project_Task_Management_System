using Moq;
using Xunit;
using ProjectManagementSystem.Api.Services;
using ProjectManagementSystem.Api.Repositories;
using ProjectManagementSystem.Api.Models;
using ProjectManagementSystem.Api.DTOs;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace ProjectManagementSystem.Tests.Services
{
    public class TaskServiceTests
    {
        private readonly Mock<ITaskRepository> _taskRepo;
        private readonly Mock<IProjectRepository> _projectRepo;
        private readonly Mock<IUserRepository> _userRepo;
        private readonly Mock<INotificationRepository> _notifRepo;

        private readonly TaskService _service;

        public TaskServiceTests()
        {
            // Mock all repositories
            _taskRepo = new Mock<ITaskRepository>();
            _projectRepo = new Mock<IProjectRepository>();
            _userRepo = new Mock<IUserRepository>();
            _notifRepo = new Mock<INotificationRepository>();

            // Create service with mocks
            _service = new TaskService(
                _taskRepo.Object,
                _projectRepo.Object,
                _userRepo.Object,
                _notifRepo.Object
            );
        }

        // ----- Get all tasks -----
        [Fact]
        public async Task GetAllTasksAsync_ReturnsDtos()
        {
            // Fake tasks
            var tasks = new List<TaskItem>
            {
                new TaskItem { Id = 1, Title = "T1" },
                new TaskItem { Id = 2, Title = "T2" }
            };

            _taskRepo.Setup(r => r.GetAllWithDetailsAsync()).ReturnsAsync(tasks);

            // Call service
            var result = await _service.GetAllTasksAsync();

            // Validate
            Assert.Equal(2, result.Count());
            Assert.Contains(result, t => t.Title == "T1");
        }

        // ----- Get tasks for a user -----
        [Fact]
        public async Task GetMyTasksAsync_FiltersBlockedTasks()
        {
            // Task with completed dependency
            var task = new TaskItem
            {
                Id = 1,
                Title = "Task1",
                Dependencies = new List<TaskDependency>
                {
                    new TaskDependency
                    {
                        DependsOnTask = new TaskItem { Status = "Completed" }
                    }
                }
            };

            _taskRepo.Setup(r => r.GetByAssignedToIdAsync(5))
                     .ReturnsAsync(new List<TaskItem> { task });

            var result = await _service.GetMyTasksAsync(5);

            Assert.Single(result);
        }

        // ----- Create task -----
        [Fact]
        public async Task CreateTaskAsync_ReturnsNull_WhenProjectNotFound()
        {
            _projectRepo.Setup(r => r.GetByIdAsync(1)).ReturnsAsync((Project?)null);

            var dto = new TaskDto { ProjectId = 1 };

            var result = await _service.CreateTaskAsync(dto);

            Assert.Null(result);
        }

        [Fact]
        public async Task CreateTaskAsync_AddsTaskAndNotification()
        {
            // Fake project
            var project = new Project { Id = 1 };
            _projectRepo.Setup(r => r.GetByIdAsync(1)).ReturnsAsync(project);

            // Fake save
            var task = new TaskItem { Id = 1, ProjectId = 1, AssignedToId = 5, Title = "Test" };
            _taskRepo.Setup(r => r.AddAsync(It.IsAny<TaskItem>()))
                     .Callback<TaskItem>(t => t.Id = 1)
                     .Returns(Task.CompletedTask);

            _taskRepo.Setup(r => r.GetByIdWithDetailsAsync(1))
                     .ReturnsAsync(task);

            var dto = new TaskDto { ProjectId = 1, AssignedToUserId = 5, Title = "Test" };

            var result = await _service.CreateTaskAsync(dto);

            Assert.NotNull(result);
            _notifRepo.Verify(n => n.AddAsync(It.IsAny<Notification>()), Times.Once);
        }

        // ----- Update task status -----
        [Fact]
        public async Task UpdateTaskStatusAsync_ReturnsNull_WhenTaskNotFound()
        {
            _taskRepo.Setup(r => r.GetByIdWithDetailsAsync(1))
                     .ReturnsAsync((TaskItem?)null);

            var result = await _service.UpdateTaskStatusAsync(1, "Completed", 5, "User");

            Assert.Null(result);
        }

        // ----- Update task -----
        [Fact]
        public async Task UpdateTaskAsync_UpdatesFieldsAndAddsNotification()
        {
            var task = new TaskItem { Id = 1, Title = "Old", AssignedToId = 5 };

            _taskRepo.Setup(r => r.GetByIdWithDetailsAsync(1))
                     .ReturnsAsync(task);

            var dto = new TaskDto { Title = "New" };

            var result = await _service.UpdateTaskAsync(1, dto);

            Assert.Equal("New", task.Title);
            _notifRepo.Verify(n => n.AddAsync(It.IsAny<Notification>()), Times.Once);
        }

        // ----- Assign task -----
        [Fact]
        public async Task AssignTaskAsync_ReturnsFalse_WhenTaskNotFound()
        {
            _taskRepo.Setup(r => r.GetByIdWithDetailsAsync(1))
                     .ReturnsAsync((TaskItem?)null);

            var result = await _service.AssignTaskAsync(1, 5);

            Assert.False(result);
        }

        [Fact]
        public async Task AssignTaskAsync_AssignsTaskAndAddsNotification()
        {
            var task = new TaskItem { Id = 1, Title = "T1" };

            _taskRepo.Setup(r => r.GetByIdWithDetailsAsync(1))
                     .ReturnsAsync(task);

            var result = await _service.AssignTaskAsync(1, 5);

            Assert.True(result);
            _notifRepo.Verify(n => n.AddAsync(It.IsAny<Notification>()), Times.Once);
        }

        // ----- Delete task -----
        [Fact]
        public async Task DeleteTaskAsync_ReturnsFalse_WhenTaskNotFound()
        {
            _taskRepo.Setup(r => r.GetByIdWithDetailsAsync(1))
                     .ReturnsAsync((TaskItem?)null);

            var result = await _service.DeleteTaskAsync(1);

            Assert.False(result);
        }

        [Fact]
        public async Task DeleteTaskAsync_DeletesTaskAndAddsNotification()
        {
            var task = new TaskItem { Id = 1, Title = "T1", AssignedToId = 5 };

            // Mock repository behavior
            _taskRepo.Setup(r => r.GetByIdWithDetailsAsync(1))
                     .ReturnsAsync(task);

            _taskRepo.Setup(r => r.GetDependenciesAsync(1))
                     .ReturnsAsync(new List<TaskDependency>());

            _taskRepo.Setup(r => r.GetReverseDependenciesAsync(1))
                     .ReturnsAsync(new List<TaskDependency>());

            _taskRepo.Setup(r => r.SaveChangesAsync())
                     .Returns(Task.CompletedTask);

            var result = await _service.DeleteTaskAsync(1);

            Assert.True(result);
            _notifRepo.Verify(n => n.AddAsync(It.IsAny<Notification>()), Times.Once);
        }
    }
}

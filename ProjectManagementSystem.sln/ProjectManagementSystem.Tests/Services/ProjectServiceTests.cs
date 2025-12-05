using Moq;
using ProjectManagementSystem.Api.Models;
using ProjectManagementSystem.Api.Services;
using ProjectManagementSystem.Api.Repositories;
using ProjectManagementSystem.Api.DTOs;
using Xunit;
using System.Collections.Generic;
using System.Threading.Tasks;
using System.Linq;

public class ProjectServiceTests
{
    // mocks for repositories
    private readonly Mock<IProjectRepository> _projectRepo;
    private readonly Mock<ITaskRepository> _taskRepo;
    private readonly Mock<IUserRepository> _userRepo;
    private readonly Mock<INotificationRepository> _notifRepo;

    // service we are testing
    private readonly ProjectService _service;

    public ProjectServiceTests()
    {
        // create mock objects
        _projectRepo = new Mock<IProjectRepository>();
        _taskRepo = new Mock<ITaskRepository>();
        _userRepo = new Mock<IUserRepository>();
        _notifRepo = new Mock<INotificationRepository>();

        // pass mocks to service
        _service = new ProjectService(
            _projectRepo.Object,
            _taskRepo.Object,
            _userRepo.Object,
            _notifRepo.Object
        );
    }

    [Fact]
    public async Task GetAllProjectsAsync_ReturnsMappedProjects()
    {
        // setup mock project list
        var mockProjects = new List<Project>
        {
            new Project { Id = 1, Name = "Proj1" },
            new Project { Id = 2, Name = "Proj2" }
        };

        // mock tasks for project 1
        var mockTasks = new List<TaskItem>
        {
            new TaskItem { Id = 10, ProjectId = 1, Title = "Task1" }
        };

        _projectRepo.Setup(r => r.GetAllWithDetailsAsync()).ReturnsAsync(mockProjects);
        _taskRepo.Setup(r => r.GetByProjectIdWithDetailsAsync(1)).ReturnsAsync(mockTasks);
        _taskRepo.Setup(r => r.GetByProjectIdWithDetailsAsync(2)).ReturnsAsync(new List<TaskItem>());

        var result = await _service.GetAllProjectsAsync();

        Assert.Equal(2, result.Count());
    }

    [Fact]
    public async Task GetProjectByIdAsync_ReturnsDto_WhenExists()
    {
        // mock existing project
        var project = new Project { Id = 1, Name = "TestProj" };
        var tasks = new List<TaskItem>();

        _projectRepo.Setup(r => r.GetByIdWithDetailsAsync(1)).ReturnsAsync(project);
        _taskRepo.Setup(r => r.GetByProjectIdWithDetailsAsync(1)).ReturnsAsync(tasks);

        var result = await _service.GetProjectByIdAsync(1);

        Assert.NotNull(result);
        Assert.Equal("TestProj", result.Name);
    }

    [Fact]
    public async Task GetProjectByIdAsync_ReturnsNull_WhenNotFound()
    {
        // mock missing project
        _projectRepo.Setup(r => r.GetByIdWithDetailsAsync(99)).ReturnsAsync((Project?)null);

        var result = await _service.GetProjectByIdAsync(99);

        Assert.Null(result);
    }

    [Fact]
    public async Task GetMyProjectsAsync_ReturnsList_WhenUserHasProjects()
    {
        // user has projects
        var projects = new List<Project>
        {
            new Project { Id = 1, Name = "Proj1" }
        };

        var tasks = new List<TaskItem>
        {
            new TaskItem { Id = 5, ProjectId = 1 }
        };

        _projectRepo.Setup(r => r.GetByAssignedUserIdAsync(10)).ReturnsAsync(projects);
        _taskRepo.Setup(r => r.GetAllWithDetailsAsync()).ReturnsAsync(tasks);

        var result = await _service.GetMyProjectsAsync(10);

        Assert.Single(result);
        Assert.Equal("Proj1", result.First().Name);
    }

    [Fact]
    public async Task GetMyProjectsAsync_ReturnsEmpty_WhenNoProjects()
    {
        // user has no projects
        _projectRepo.Setup(r => r.GetByAssignedUserIdAsync(10))
            .ReturnsAsync(new List<Project>());

        var result = await _service.GetMyProjectsAsync(10);

        Assert.Empty(result);
    }

    [Fact]
    public async Task CreateProjectAsync_CreatesProject_AndSendsNotification()
    {
        // mock project input
        var dto = new ProjectDto
        {
            Name = "New Project",
            Description = "Desc",
            AssignedUserId = 5
        };

        // mock assigned user
        var user = new User { Id = 5, Username = "User1" };

        _userRepo.Setup(r => r.GetByIdAsync(5)).ReturnsAsync(user);

        Project? savedProject = null;

        // capture project when saved
        _projectRepo.Setup(r => r.AddAsync(It.IsAny<Project>()))
            .Callback<Project>(p => savedProject = p)
            .Returns(Task.CompletedTask);

        var result = await _service.CreateProjectAsync(1, dto);

        Assert.True(result.Success);
        Assert.Equal("New Project", savedProject.Name);

        // ensure notification is sent
        _notifRepo.Verify(n => n.AddAsync(It.IsAny<Notification>()), Times.Once);
    }

    [Fact]
    public async Task CreateProjectAsync_NoUser_NoNotification()
    {
        // no assigned user
        var dto = new ProjectDto
        {
            Name = "Proj",
            Description = "Desc",
            AssignedUserId = null
        };

        var result = await _service.CreateProjectAsync(1, dto);

        Assert.True(result.Success);
        _notifRepo.Verify(n => n.AddAsync(It.IsAny<Notification>()), Times.Never);
    }

    [Fact]
    public async Task UpdateProjectAsync_UpdatesProject()
    {
        // mock existing project
        var project = new Project
        {
            Id = 1,
            Name = "Old",
            Description = "D",
            AssignedUserId = 9
        };

        // mock updated values
        var dto = new ProjectDto
        {
            Name = "Updated",
            Description = "NewDesc",
            AssignedUserId = 9
        };

        _projectRepo.Setup(r => r.GetByIdAsync(1)).ReturnsAsync(project);

        var result = await _service.UpdateProjectAsync(1, dto);

        Assert.True(result.Success);
        Assert.Equal("Updated", result.Project.Name);
    }

    [Fact]
    public async Task UpdateProjectAsync_ReturnsFail_WhenNotFound()
    {
        // mock missing project
        _projectRepo.Setup(r => r.GetByIdAsync(99))
            .ReturnsAsync((Project?)null);

        var dto = new ProjectDto { Name = "X", Description = "Y" };

        var result = await _service.UpdateProjectAsync(99, dto);

        Assert.False(result.Success);
        Assert.Equal("Project not found.", result.Message);
    }

    [Fact]
    public async Task DeleteProjectAsync_Success()
    {
        // mock project with tasks
        var project = new Project
        {
            Id = 1,
            Name = "Proj",
            AssignedUserId = 5,
            Tasks = new List<TaskItem>
            {
                new TaskItem { Id = 10 },
                new TaskItem { Id = 20 }
            }
        };

        var deps = new List<TaskDependency>
        {
            new TaskDependency { TaskId = 10, DependsOnTaskId = 20 }
        };

        _projectRepo.Setup(r => r.GetByIdWithDetailsAsync(1)).ReturnsAsync(project);
        _taskRepo.Setup(r => r.GetDependenciesByTaskIdsAsync(It.IsAny<List<int>>())).ReturnsAsync(deps);
        _taskRepo.Setup(r => r.RemoveDependenciesAsync(deps)).Returns(Task.CompletedTask);
        _taskRepo.Setup(r => r.Delete(It.IsAny<TaskItem>()));
        _projectRepo.Setup(r => r.Delete(project));
        _projectRepo.Setup(r => r.SaveChangesAsync()).Returns(Task.CompletedTask);

        var result = await _service.DeleteProjectAsync(1);

        Assert.True(result.Success);
    }

    [Fact]
    public async Task DeleteProjectAsync_ReturnsFail_WhenNotFound()
    {
        // mock missing project
        _projectRepo.Setup(r => r.GetByIdWithDetailsAsync(99))
            .ReturnsAsync((Project?)null);

        var result = await _service.DeleteProjectAsync(99);

        Assert.False(result.Success);
    }
}

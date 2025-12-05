&nbsp; # Project Task Management System



&nbsp; A full-stack Task Management System built with \*\*ASP.NET Core Web API\*\*, \*\*Entity Framework Core\*\*, and a \*\*React + Vite frontend\*\*.  

&nbsp; This project enables teams to manage tasks, track progress, view dependencies, and collaborate efficiently with secure authentication and authorization.



&nbsp; ---



&nbsp; ## 📌 Overview



&nbsp; - User authentication with JWT (access + refresh tokens)  

&nbsp; - Create, update, delete, and assign tasks  

&nbsp; - Mark tasks as completed  

&nbsp; - Manage task dependencies  

&nbsp; - User dashboard displaying assigned tasks  

&nbsp; - In-app notifications  

&nbsp; - Clean \*\*Controller → Service → Repository\*\* architecture  

&nbsp; - React Context for global state management (avoids prop-drilling)



&nbsp; ---



&nbsp; ## 🧰 Tech Stack



&nbsp; ### 🔧 Backend

&nbsp; - ASP.NET Core Web API  

&nbsp; - Entity Framework Core  

&nbsp; - SQL Server  

&nbsp; - JWT Authentication  

&nbsp; - Repository + Service Pattern  



&nbsp; ### 💻 Frontend

&nbsp; - React + Vite  

&nbsp; - React Context API  

&nbsp; - Axios  

&nbsp; - React Testing Library + Vitest  



&nbsp; ---



&nbsp; ## 🔄 Simple Application Flow



&nbsp; 1. User logs in → API returns \*\*JWT access \& refresh tokens\*\*  

&nbsp; 2. Frontend stores auth state using \*\*React Context\*\*  

&nbsp; 3. User views assigned tasks, filters, sees details, or updates status  

&nbsp; 4. Task operations (create/update/complete) call \*\*REST API endpoints\*\*  

&nbsp; 5. Backend services apply business logic \& update SQL Server via EF Core  

&nbsp; 6. UI updates instantly with the latest data  



&nbsp; ---



&nbsp; ## 🛠 Backend Setup



&nbsp; ```sh

&nbsp; cd ProjectManagementSystem.Api

&nbsp; dotnet restore

&nbsp; dotnet build

&nbsp; dotnet ef database update

&nbsp; dotnet run



&nbsp; Backend runs at:

&nbsp; http://localhost:5136





&nbsp; ## 💻 Frontend Setup



&nbsp; cd ProjectManagementSystem\_Frontend

&nbsp; npm install

&nbsp; npm run dev



&nbsp; Frontend runs at:

&nbsp; http://localhost:5173


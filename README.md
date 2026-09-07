# ⚡ Employee Management System — Full-Stack Web Application

**Employee Management System (EMS)** is a full-stack web application developed to efficiently manage employee information and organizational activities through a centralized platform.

The application provides dedicated dashboards and role-based access for **Administrators, Managers, and Employees**, with modules for employee management, departments, attendance, leave, payroll, announcements, and reports.

Built using a modern **React.js frontend**, **Spring Boot REST backend**, **Spring Data JPA/Hibernate**, and **MySQL database**.

---

## 🚀 Key Features

### 👤 Authentication & User Management

- User registration
- User login
- Role-based access control
- Protected application routes
- User approval workflow
- User status management
- Secure password handling

### 👨‍💼 Employee Management

- Create employee records
- View employee information
- Update employee details
- Delete employee records
- Search employees
- Manage employee status
- Assign departments
- Manage designations
- Maintain salary and contact information
- Maintain employee codes

### 🏢 Department Management

- Create departments
- View departments
- Update department information
- Delete departments
- Associate employees with departments
- View department-wise employees

### 🕒 Attendance Management

- Record employee attendance
- Update attendance records
- Delete attendance records
- Filter attendance by date
- Search attendance records
- View attendance statistics

Supported attendance statuses:

```text
PRESENT
ABSENT
HALF_DAY
LATE
ON_LEAVE
```

### 📝 Leave Management

- Employee leave application
- View leave requests
- Approve leave requests
- Reject leave requests
- Track leave status
- Manage employee leave activities

### 💰 Payroll Management

- Maintain employee payroll information
- Manage salary-related information
- View payroll records
- Provide payroll information according to user role

### 📢 Announcement Management

- Create announcements
- View announcements
- Share organizational updates
- Display announcements to employees

### 📊 Reports & Dashboard

- Employee statistics
- Attendance information
- Leave information
- Payroll information
- Department information
- Role-specific dashboard information

---

## 👑 Admin Command Center

The **Admin Dashboard** provides centralized control over the application.

### Admin Capabilities

- Monitor employee statistics
- Manage employees
- Manage departments
- Manage attendance
- Manage leave requests
- Manage payroll
- Manage announcements
- View reports
- Approve registered users
- Reject user registrations
- Manage user status

### Dashboard Statistics

```text
┌──────────────────────┐
│   Total Employees    │
├──────────────────────┤
│   Approved Users     │
├──────────────────────┤
│   Pending Approvals  │
├──────────────────────┤
│   Rejected Users     │
└──────────────────────┘
```

---

## 👨‍💼 Manager Portal

The **Manager Dashboard** provides managers with access to employee-related management and monitoring functionality.

### Manager Capabilities

- View relevant employee information
- Monitor employee attendance
- Manage attendance activities
- Manage leave-related activities
- View employee information
- Access manager-specific dashboard

---

## 👨‍💻 Employee Portal

The **Employee Dashboard** provides employees with access to their employment-related information.

### Employee Capabilities

- View personal information
- View employee details
- View attendance
- Apply for leave
- View leave information
- View payroll information
- View announcements

---

# 🛠️ Technology Stack

| Layer               | Technologies                                                 |
| ------------------- | ------------------------------------------------------------ |
| **Frontend**        | React.js, Vite, JavaScript, HTML5, CSS3, React Router, Axios |
| **Backend**         | Java, Spring Boot, Spring Data JPA, Hibernate, REST APIs     |
| **Database**        | MySQL 8.0                                                    |
| **Build Tool**      | Maven                                                        |
| **API Testing**     | Postman                                                      |
| **Development**     | Spring Tool Suite, Visual Studio Code                        |
| **Version Control** | Git, GitHub                                                  |

---

# 🏗️ System Architecture

The application follows a layered full-stack architecture.

```text
                         ┌──────────────────────┐
                         │      User / Browser  │
                         └──────────┬───────────┘
                                    │
                                    ▼
                         ┌──────────────────────┐
                         │      React.js        │
                         │      Frontend        │
                         └──────────┬───────────┘
                                    │
                              Axios / REST
                                    │
                                    ▼
                         ┌──────────────────────┐
                         │    Spring Boot       │
                         │    REST Controllers  │
                         └──────────┬───────────┘
                                    │
                                    ▼
                         ┌──────────────────────┐
                         │    Service Layer     │
                         │   Business Logic     │
                         └──────────┬───────────┘
                                    │
                                    ▼
                         ┌──────────────────────┐
                         │  Repository Layer    │
                         │    Spring Data JPA   │
                         └──────────┬───────────┘
                                    │
                                    ▼
                         ┌──────────────────────┐
                         │  Hibernate / JPA     │
                         └──────────┬───────────┘
                                    │
                                    ▼
                         ┌──────────────────────┐
                         │       MySQL          │
                         │      Database        │
                         └──────────────────────┘
```

---

# 📁 Repository Structure

```text
employee-management-system/
│
├── emf/                              # React Frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   │
│   ├── package.json
│   ├── vite.config.js
│   └── index.html
│
├── employee-management2/             # Spring Boot Backend
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── com/
│   │   │   │       └── excelr/
│   │   │   │           └── employee/
│   │   │   │               ├── controller/
│   │   │   │               ├── service/
│   │   │   │               ├── repository/
│   │   │   │               ├── entity/
│   │   │   │               └── ...
│   │   │   │
│   │   │   └── resources/
│   │   │       └── application.properties
│   │   │
│   │   └── test/
│   │
│   ├── pom.xml
│   └── ...
│
├── .gitignore
└── README.md
```

---

# 🔌 REST API

The backend exposes RESTful APIs that are consumed by the React frontend.

## Main API Modules

```text
/api/auth
/api/users
/api/employees
/api/departments
/api/attendance
/api/leaves
/api/payroll
```

## Example Endpoints

### Authentication

```http
POST /api/auth/register
POST /api/auth/login
```

### Employees

```http
GET    /api/employees
POST   /api/employees
PUT    /api/employees/{id}
DELETE /api/employees/{id}
```

### Departments

```http
GET    /api/departments
POST   /api/departments
PUT    /api/departments/{id}
DELETE /api/departments/{id}
```

### Attendance

```http
GET    /api/attendance
POST   /api/attendance/manual/{employeeId}
PUT    /api/attendance/{id}
DELETE /api/attendance/{id}
```

---

# 🗄️ Database Design

The application uses **MySQL** for persistent data storage.

### Main Tables

```text
┌────────────────────┐
│       users        │
└─────────┬──────────┘
          │
          ▼
┌────────────────────┐
│     employees      │
└──────┬─────┬───────┘
       │     │
       │     ├─────────────────┐
       ▼     ▼                 ▼
┌──────────┐ ┌──────────────┐ ┌───────────┐
│attendance│ │leave_requests│ │  payroll  │
└──────────┘ └──────────────┘ └───────────┘

┌────────────────────┐
│    departments     │
└─────────┬──────────┘
          │
          ▼
      employees

┌────────────────────┐
│   announcements    │
└────────────────────┘
```

### Database Tables

- `users`
- `employees`
- `departments`
- `attendance`
- `leave_requests`
- `payroll`
- `announcements`

---

# 🔐 Role-Based Access

The application provides different functionality based on the user's role.

| Module                | Admin | Manager | Employee |
| --------------------- | :---: | :-----: | :------: |
| Dashboard             |  ✅   |   ✅    |    ✅    |
| Employee Management   |  ✅   |   ✅    |    ❌    |
| Department Management |  ✅   |  View   |    ❌    |
| Attendance            |  ✅   |   ✅    |   View   |
| Leave                 |  ✅   |   ✅    |  Apply   |
| Payroll               |  ✅   |  View   |   View   |
| Announcements         |  ✅   |  View   |   View   |
| Reports               |  ✅   | Limited |    ❌    |
| User Approval         |  ✅   |   ❌    |    ❌    |

---

# 🔄 Application Workflow

The general application workflow is:

```text
User Registration
       │
       ▼
Admin Approval
       │
       ▼
User Login
       │
       ▼
Role Verification
       │
       ├──────────────┬───────────────┐
       ▼              ▼               ▼
     ADMIN          MANAGER        EMPLOYEE
       │              │               │
       ▼              ▼               ▼
Admin Dashboard   Manager Portal   Employee Portal
       │              │               │
       └──────────────┼───────────────┘
                      ▼
               Application Modules
                      │
                      ▼
                MySQL Database
```

---

# 🔄 API Request Flow

Example: Creating an Employee

```text
Admin
  │
  ▼
React Employee Form
  │
  ▼
Axios Request
  │
  ▼
POST /api/employees
  │
  ▼
EmployeeController
  │
  ▼
EmployeeService
  │
  ▼
EmployeeRepository
  │
  ▼
Hibernate / JPA
  │
  ▼
MySQL
```

---

# ⚡ Quick Start

## Prerequisites

Install the following:

- Java
- Maven
- Node.js
- npm
- MySQL
- Git

---

## 1. Clone Repository

```bash
git clone https://github.com/jagan1658/employee-management-system.git
```

```bash
cd employee-management-system
```

---

## 2. Configure MySQL

Create the database:

```sql
CREATE DATABASE employee_management_system;
```

Open:

```text
employee-management2/src/main/resources/application.properties
```

Configure your database credentials:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/employee_management_system?useSSL=false&serverTimezone=Asia/Kolkata&allowPublicKeyRetrieval=true

spring.datasource.username=root
spring.datasource.password=YOUR_PASSWORD

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
```

Replace `YOUR_PASSWORD` with your local MySQL password.

> Do not commit database passwords or other sensitive credentials to GitHub.

---

## 3. Start Backend

Open a terminal:

```bash
cd employee-management2
```

Run:

```bash
mvn spring-boot:run
```

Backend:

```text
http://localhost:8080
```

---

## 4. Start Frontend

Open another terminal:

```bash
cd emf
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend:

```text
http://localhost:5173
```

> Vite may automatically use another available port if `5173` is already occupied.

---

# 🧪 API Testing

The backend REST APIs can be tested using **Postman**.

Example requests:

```text
Authentication
POST /api/auth/register
POST /api/auth/login

Employees
GET /api/employees
POST /api/employees

Departments
GET /api/departments

Attendance
GET /api/attendance

Leave
GET /api/leaves

Payroll
GET /api/payroll
```

---

# 🖥️ Application Modules

```text
                    Employee Management System
                              │
          ┌───────────────────┼───────────────────┐
          │                   │                   │
       Admin Portal       Manager Portal     Employee Portal
          │                   │                   │
          ▼                   ▼                   ▼
     Employees            Employees          My Profile
     Departments           Attendance         Attendance
     Attendance             Leave             Leave
     Leave                  Payroll            Payroll
     Payroll                Announcements      Announcements
     Announcements
     Reports
```

---

# 📸 Screenshots

Add application screenshots here to showcase the project.

Recommended screenshots:

```text
screenshots/
│
├── login.png
├── register.png
├── admin-dashboard.png
├── employee-dashboard.png
├── manager-dashboard.png
├── employee-management.png
├── department-management.png
├── attendance-management.png
├── leave-management.png
├── payroll-management.png
└── announcements.png
```

Example:

```markdown
## Login

![Login Page](screenshots/login.png)

## Admin Dashboard

![Admin Dashboard](screenshots/admin-dashboard.png)

## Employee Management

![Employee Management](screenshots/employee-management.png)
```

---

# 🎯 Key Learning Outcomes

This project provided practical experience in:

- Core Java
- Spring Boot
- REST API development
- Spring Data JPA
- Hibernate ORM
- MySQL
- React.js
- React Router
- Axios
- CRUD operations
- Role-based access control
- Entity relationships
- Frontend-backend integration
- API testing with Postman
- Git and GitHub
- Application debugging
- Full-stack application development

---

# 🚀 Future Enhancements

Planned improvements may include:

- JWT-based authentication
- Password reset functionality
- Email notifications
- Advanced dashboard analytics
- PDF report generation
- Excel report export
- Automated payroll calculation
- Attendance calendar
- Leave balance management
- Employee profile image upload
- Unit and integration testing
- Docker containerization
- Cloud deployment
- Enhanced mobile responsiveness

---

# 📌 Project Highlights

```text
✓ Full-Stack Web Application
✓ Role-Based Access Control
✓ RESTful Backend APIs
✓ React.js Frontend
✓ Spring Boot Backend
✓ Spring Data JPA + Hibernate
✓ MySQL Database
✓ CRUD Operations
✓ Employee & Department Management
✓ Attendance Management
✓ Leave Management
✓ Payroll Management
✓ GitHub Version Control
```

---

# 👨‍💻 Author

## Jaganmohan Reddy

GitHub:
https://github.com/jagan1658

Project Repository:
https://github.com/jagan1658/employee-management-system

---

# ⭐ Support

If you find this project useful or interesting, consider giving the repository a ⭐ on GitHub.

---

## 📄 License

This project is developed for **educational and portfolio purposes**.

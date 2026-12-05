# Hostel Management System

A web-based application developed using Spring Boot and MySQL to manage hostel student admissions, room allocation and fee details efficiently.

## Features

- Add new hostel student admissions.
- View all registered students.
- Update existing student details.
- Delete student records.
- Search student details by ID.
- Automatically generate student IDs.
- Allocate rooms based on room availability.
- Display room occupancy status.
- Prevent booking of already full rooms.
- Calculate pending hostel fees automatically.
- Filter students by pending fees.
- View students based on room number.
- Generate admission reports by date range.
- Validate student and admission details.
- Responsive user interface.

## Technologies Used

- Java 17
- Spring Boot 3.3.5
- Spring MVC
- Spring Data JPA
- MySQL
- HTML
- CSS
- JavaScript
- Bootstrap 5
- Maven

## Student Details

The system manages the following information:

- Student ID
- Student Name
- Room Number
- Admission Date
- Total Fees
- Fees Paid
- Pending Fees

## Validation Rules

- Student name is required and must contain only letters.
- Room number must be selected from the available rooms using the dropdown selection box.
- Admission date cannot be in the past.
- Fees paid cannot be negative.
- Fees paid cannot exceed the total hostel fees.
- Room allocation is allowed only for available hostel rooms.
- Each room has a maximum capacity of 3 students.
- Required student details must be provided.

## Database Setup

1. Install MySQL.
2. Create a database named `hostel_db`.
3. Configure your MySQL username and password in `application.properties`.
4. The application automatically creates and updates the required database table using Spring Data JPA.

## How to Run

1. Clone this repository.
2. Open the project in Eclipse IDE or IntelliJ IDEA.
3. Make sure Java 17 and MySQL are installed.
4. Start your MySQL server.
5. Configure the database credentials in `application.properties`.
6. Run the `HostelApplication.java` file.
7. Open your browser and visit:

`http://localhost:8080`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/hostel-students` | Add a student |
| GET | `/api/v1/hostel-students` | View all students |
| GET | `/api/v1/hostel-students/{id}` | Get student by ID |
| PUT | `/api/v1/hostel-students/{id}` | Update student |
| DELETE | `/api/v1/hostel-students/{id}` | Delete student |
| GET | `/api/v1/hostel-students/next-id` | Get next student ID |
| GET | `/api/v1/hostel-students/rooms` | View room availability |
| GET | `/api/v1/hostel-students/total-fees` | View total hostel fees |
| GET | `/api/v1/hostel-students/reports/pending-fees?amount=1000` | Filter pending fees |
| GET | `/api/v1/hostel-students/reports/room?roomNo=101` | Filter by room |
| GET | `/api/v1/hostel-students/reports/admissions?start=2026-01-01&end=2026-12-31` | Filter admissions by date |

## Live Demo

Deployed Website: https://hostel-management-system-aiet.up.railway.app

# Screenshots

 ## Dashboard

 <img width="1912" height="1101" alt="Dashboard" src="https://github.com/user-attachments/assets/bdcea09a-6e10-486f-9b50-5d8dad3f9429" />

 ## Add Student

 <img width="1795" height="872" alt="ADD STUDENT" src="https://github.com/user-attachments/assets/6341e804-05b7-4fd9-b112-211dbc996a3d" />

 <img width="932" height="672" alt="ADD SUCESS" src="https://github.com/user-attachments/assets/dd655f46-d031-4ed8-b898-d057603bcb6c" />

 ## View Student
 <img width="1772" height="1081" alt="View student" src="https://github.com/user-attachments/assets/6d29b28a-0e69-440c-a248-5434cb341e5f" />

 ## Edit Student

 <img width="662" height="692" alt="Edit Student1" src="https://github.com/user-attachments/assets/b7fcbc16-2c4a-45fb-93db-85acc7528a95" />

 <img width="1282" height="247" alt="edited successful" src="https://github.com/user-attachments/assets/84736c10-12d0-4a3b-bfba-9a4b5bda6266" />

 ## Delete Student

 <img width="802" height="310" alt="delete student" src="https://github.com/user-attachments/assets/f8e5b715-58c5-4caa-aab1-e4f3f655b480" />

 <img width="1330" height="837" alt="Deleted sucessful" src="https://github.com/user-attachments/assets/78f38c47-d58a-41bc-a7be-f05b3b896e15" />

 ## Reports

 <img width="1842" height="945" alt="REPORTS" src="https://github.com/user-attachments/assets/3c95f0d1-e3d2-4c42-98cd-e52d637a9eea" />

 ## Reports of Pending fees

 <img width="1697" height="377" alt="students pending fee show" src="https://github.com/user-attachments/assets/36efd952-ab2b-4a73-ac74-91079391a2b3" />

 <img width="1591" height="682" alt="Reports of pending fees" src="https://github.com/user-attachments/assets/201b214b-153a-48c9-a521-9a69bf312e59" />

 ## Reports of Students in Particular Room

 <img width="1612" height="602" alt="ROOM SHOW" src="https://github.com/user-attachments/assets/491dde10-930b-4a38-8240-7eaba6272946" />

 ## Reports of Admission Date

<img width="1362" height="282" alt="students admitted show" src="https://github.com/user-attachments/assets/40d4ed57-754d-46f0-ba70-cea26dbc0906" />

 <img width="1572" height="737" alt="admission report" src="https://github.com/user-attachments/assets/52fd75aa-8517-46a9-8cf4-ffb4db58a9b0" />


 ## Author

*Name:* Hemanth DM  
*USN:* 4AL24CS086










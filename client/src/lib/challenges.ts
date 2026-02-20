import { type Challenge } from "@shared/schema";

export const STATIC_CHALLENGES: Challenge[] = [
  {
    id: 1,
    title: "Select All Users",
    description: "Retrieve all columns from the 'users' table.",
    difficulty: "Easy",
    orderIndex: 0,
    initialSql: `
      CREATE TABLE users (id SERIAL PRIMARY KEY, name TEXT, email TEXT);
      INSERT INTO users (name, email) VALUES ('Alice', 'alice@example.com'), ('Bob', 'bob@example.com'), ('Charlie', 'charlie@example.com');
    `,
    expectedResultSnippet: "Alice"
  },
  {
    id: 2,
    title: "Filter by Age",
    description: "Select names of users who are older than 25 from the 'employees' table.",
    difficulty: "Easy",
    orderIndex: 1,
    initialSql: `
      CREATE TABLE employees (id SERIAL PRIMARY KEY, name TEXT, age INTEGER);
      INSERT INTO employees (name, age) VALUES ('Dave', 22), ('Eve', 29), ('Frank', 35), ('Grace', 24);
    `,
    expectedResultSnippet: "Eve"
  },
  {
    id: 3,
    title: "Count Orders",
    description: "Count the total number of orders in the 'orders' table. Return the column as 'total_orders'.",
    difficulty: "Easy",
    orderIndex: 2,
    initialSql: `
      CREATE TABLE orders (id SERIAL PRIMARY KEY, item TEXT, amount INTEGER);
      INSERT INTO orders (item, amount) VALUES ('Book', 15), ('Pen', 2), ('Laptop', 1200), ('Phone', 800);
    `,
    expectedResultSnippet: "4"
  },
  {
    id: 4,
    title: "Find Expensive Items",
    description: "Find all items from 'products' that cost more than $50. Sort them by price descending.",
    difficulty: "Medium",
    orderIndex: 3,
    initialSql: `
      CREATE TABLE products (id SERIAL PRIMARY KEY, name TEXT, price INTEGER);
      INSERT INTO products (name, price) VALUES ('Mouse', 20), ('Keyboard', 80), ('Monitor', 200), ('Cable', 10);
    `,
    expectedResultSnippet: "Monitor"
  },
  {
    id: 5,
    title: "Update User Email",
    description: "Update the email of 'Bob' to 'bob.new@example.com' in the 'contacts' table. Then select all contacts to verify.",
    difficulty: "Medium",
    orderIndex: 4,
    initialSql: `
      CREATE TABLE contacts (id SERIAL PRIMARY KEY, name TEXT, email TEXT);
      INSERT INTO contacts (name, email) VALUES ('Alice', 'alice@example.com'), ('Bob', 'bob@example.com');
    `,
    expectedResultSnippet: "bob.new@example.com"
  },
  {
    id: 6,
    title: "Join Tables",
    description: "Select user names and their department names by joining 'staff' and 'departments' tables on department_id.",
    difficulty: "Medium",
    orderIndex: 5,
    initialSql: `
      CREATE TABLE departments (id SERIAL PRIMARY KEY, dept_name TEXT);
      CREATE TABLE staff (id SERIAL PRIMARY KEY, name TEXT, department_id INTEGER);
      INSERT INTO departments (dept_name) VALUES ('HR'), ('Engineering');
      INSERT INTO staff (name, department_id) VALUES ('John', 1), ('Jane', 2), ('Doe', 2);
    `,
    expectedResultSnippet: "Engineering"
  },
  {
    id: 7,
    title: "Aggregate Sales",
    description: "Calculate the total revenue (sum of price) for each category in 'sales'. Group by category.",
    difficulty: "Medium",
    orderIndex: 6,
    initialSql: `
      CREATE TABLE sales (id SERIAL PRIMARY KEY, category TEXT, price INTEGER);
      INSERT INTO sales (category, price) VALUES ('Electronics', 100), ('Electronics', 200), ('Books', 50), ('Books', 30);
    `,
    expectedResultSnippet: "300"
  },
  {
    id: 8,
    title: "Delete Inactive Users",
    description: "Delete users from 'members' table who have status 'inactive'. Then select all members.",
    difficulty: "Hard",
    orderIndex: 7,
    initialSql: `
      CREATE TABLE members (id SERIAL PRIMARY KEY, name TEXT, status TEXT);
      INSERT INTO members (name, status) VALUES ('Active User', 'active'), ('Inactive User', 'inactive'), ('Another User', 'active');
    `,
    expectedResultSnippet: "Active User"
  },
  {
    id: 9,
    title: "Complex Filtering with LIKE",
    description: "Find all movies in 'movies' table that start with 'The'.",
    difficulty: "Hard",
    orderIndex: 8,
    initialSql: `
      CREATE TABLE movies (id SERIAL PRIMARY KEY, title TEXT);
      INSERT INTO movies (title) VALUES ('The Matrix'), ('Avatar'), ('The Godfather'), ('Inception');
    `,
    expectedResultSnippet: "The Matrix"
  },
  {
    id: 10,
    title: "Subquery Challenge",
    description: "Find the name of the employee with the maximum salary from the 'salaries' table using a subquery.",
    difficulty: "Hard",
    orderIndex: 9,
    initialSql: `
      CREATE TABLE salaries (id SERIAL PRIMARY KEY, name TEXT, salary INTEGER);
      INSERT INTO salaries (name, salary) VALUES ('Junior', 50000), ('Senior', 100000), ('Lead', 150000);
    `,
    expectedResultSnippet: "Lead"
  }
];

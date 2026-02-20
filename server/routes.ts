import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

async function seedChallenges() {
  const existingChallenges = await storage.getChallenges();
  if (existingChallenges.length === 0) {
    const defaultChallenges = [
      {
        title: "Select All",
        description: "Write a query to retrieve all rows and columns from the 'employees' table.",
        initialSql: `
          CREATE TABLE employees (id SERIAL PRIMARY KEY, name TEXT, department TEXT, salary INTEGER);
          INSERT INTO employees (name, department, salary) VALUES ('Alice', 'Engineering', 80000), ('Bob', 'HR', 60000), ('Charlie', 'Engineering', 90000);
        `,
        expectedResultSnippet: "Alice",
        difficulty: "easy",
        orderIndex: 0
      },
      {
        title: "Filter by Department",
        description: "Retrieve only the names of employees in the 'Engineering' department.",
        initialSql: `
          CREATE TABLE employees (id SERIAL PRIMARY KEY, name TEXT, department TEXT, salary INTEGER);
          INSERT INTO employees (name, department, salary) VALUES ('Alice', 'Engineering', 80000), ('Bob', 'HR', 60000), ('Charlie', 'Engineering', 90000);
        `,
        expectedResultSnippet: "Alice", // and Charlie
        difficulty: "easy",
        orderIndex: 1
      },
      {
        title: "High Earners",
        description: "Find employees making more than 75000.",
        initialSql: `
          CREATE TABLE employees (id SERIAL PRIMARY KEY, name TEXT, department TEXT, salary INTEGER);
          INSERT INTO employees (name, department, salary) VALUES ('Alice', 'Engineering', 80000), ('Bob', 'HR', 60000), ('Charlie', 'Engineering', 90000);
        `,
        expectedResultSnippet: "80000",
        difficulty: "easy",
        orderIndex: 2
      },
      {
        title: "Sort by Salary",
        description: "List all employees ordered by their salary in descending order.",
        initialSql: `
          CREATE TABLE employees (id SERIAL PRIMARY KEY, name TEXT, department TEXT, salary INTEGER);
          INSERT INTO employees (name, department, salary) VALUES ('Alice', 'Engineering', 80000), ('Bob', 'HR', 60000), ('Charlie', 'Engineering', 90000);
        `,
        expectedResultSnippet: "Charlie", // First row should be Charlie
        difficulty: "easy",
        orderIndex: 3
      },
      {
        title: "Count Employees",
        description: "Count the total number of employees.",
        initialSql: `
          CREATE TABLE employees (id SERIAL PRIMARY KEY, name TEXT, department TEXT, salary INTEGER);
          INSERT INTO employees (name, department, salary) VALUES ('Alice', 'Engineering', 80000), ('Bob', 'HR', 60000), ('Charlie', 'Engineering', 90000);
        `,
        expectedResultSnippet: "3",
        difficulty: "easy",
        orderIndex: 4
      },
      {
        title: "Average Salary by Department",
        description: "Calculate the average salary for each department.",
        initialSql: `
          CREATE TABLE employees (id SERIAL PRIMARY KEY, name TEXT, department TEXT, salary INTEGER);
          INSERT INTO employees (name, department, salary) VALUES ('Alice', 'Engineering', 80000), ('Bob', 'HR', 60000), ('Charlie', 'Engineering', 90000);
        `,
        expectedResultSnippet: "85000", // Engineering average
        difficulty: "medium",
        orderIndex: 5
      },
      {
        title: "Join with Departments",
        description: "Join 'employees' with 'departments' table to show employee name and department location.",
        initialSql: `
          CREATE TABLE departments (id SERIAL PRIMARY KEY, name TEXT, location TEXT);
          CREATE TABLE employees (id SERIAL PRIMARY KEY, name TEXT, department_id INTEGER, salary INTEGER);
          INSERT INTO departments (name, location) VALUES ('Engineering', 'Building A'), ('HR', 'Building B');
          INSERT INTO employees (name, department_id, salary) VALUES ('Alice', 1, 80000), ('Bob', 2, 60000), ('Charlie', 1, 90000);
        `,
        expectedResultSnippet: "Building A",
        difficulty: "medium",
        orderIndex: 6
      },
      {
        title: "Update Salary",
        description: "Write an UPDATE statement to increase everyone's salary by 10%.",
        initialSql: `
          CREATE TABLE employees (id SERIAL PRIMARY KEY, name TEXT, department TEXT, salary INTEGER);
          INSERT INTO employees (name, department, salary) VALUES ('Alice', 'Engineering', 80000), ('Bob', 'HR', 60000), ('Charlie', 'Engineering', 90000);
        `,
        expectedResultSnippet: "", // Returns nothing or UPDATE 3
        difficulty: "medium",
        orderIndex: 7
      },
      {
        title: "Delete Employees",
        description: "Write a DELETE statement to remove all employees in the 'HR' department.",
        initialSql: `
          CREATE TABLE employees (id SERIAL PRIMARY KEY, name TEXT, department TEXT, salary INTEGER);
          INSERT INTO employees (name, department, salary) VALUES ('Alice', 'Engineering', 80000), ('Bob', 'HR', 60000), ('Charlie', 'Engineering', 90000);
        `,
        expectedResultSnippet: "",
        difficulty: "medium",
        orderIndex: 8
      },
      {
        title: "Complex Query: Highest Earner per Department",
        description: "Write a query to find the employee with the highest salary in each department.",
        initialSql: `
          CREATE TABLE employees (id SERIAL PRIMARY KEY, name TEXT, department TEXT, salary INTEGER);
          INSERT INTO employees (name, department, salary) VALUES ('Alice', 'Engineering', 80000), ('Bob', 'HR', 60000), ('Charlie', 'Engineering', 90000), ('David', 'HR', 65000);
        `,
        expectedResultSnippet: "Charlie", // Charlie and David
        difficulty: "hard",
        orderIndex: 9
      }
    ];

    for (const challenge of defaultChallenges) {
      await storage.createChallenge(challenge);
    }
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Seed the database with the initial 10 challenges
  seedChallenges().catch(console.error);

  app.get(api.challenges.list.path, async (req, res) => {
    try {
      const allChallenges = await storage.getChallenges();
      res.json(allChallenges);
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch challenges" });
    }
  });

  app.get(api.challenges.get.path, async (req, res) => {
    try {
      const challenge = await storage.getChallenge(Number(req.params.id));
      if (!challenge) {
        return res.status(404).json({ message: 'Challenge not found' });
      }
      res.json(challenge);
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch challenge" });
    }
  });

  return httpServer;
}
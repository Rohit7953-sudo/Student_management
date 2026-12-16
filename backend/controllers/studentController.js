const mongoose = require('mongoose');
const Student = require('../models/Student');
const { AppError } = require('../middleware/errorMiddleware');

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const buildStudentFilter = (queryParams) => {
  const filter = {};
  const { search, city, department, minMarks, marksGt, minAge, maxAge } = queryParams;

  if (search && String(search).trim()) {
    const regex = new RegExp(escapeRegex(String(search).trim()), 'i');
    filter.$or = [{ name: regex }, { email: regex }];
  }

  if (city && String(city).trim()) {
    filter.city = new RegExp(escapeRegex(String(city).trim()), 'i');
  }

  if (department && String(department).trim()) {
    filter.department = new RegExp(`^${escapeRegex(String(department).trim())}$`, 'i');
  }

  const rawMinMarks = minMarks !== undefined && minMarks !== '' ? minMarks : marksGt;
  if (rawMinMarks !== undefined && rawMinMarks !== '') {
    const parsedMarks = Number(rawMinMarks);
    if (Number.isNaN(parsedMarks)) {
      throw new AppError('minMarks must be a valid number', 400);
    }
    filter.marks = { $gt: parsedMarks };
  }

  const ageQuery = {};
  if (minAge !== undefined && minAge !== '') {
    const parsedMinAge = Number(minAge);
    if (Number.isNaN(parsedMinAge)) {
      throw new AppError('minAge must be a valid number', 400);
    }
    ageQuery.$gte = parsedMinAge;
  }

  if (maxAge !== undefined && maxAge !== '') {
    const parsedMaxAge = Number(maxAge);
    if (Number.isNaN(parsedMaxAge)) {
      throw new AppError('maxAge must be a valid number', 400);
    }
    ageQuery.$lte = parsedMaxAge;
  }

  if (
    ageQuery.$gte !== undefined &&
    ageQuery.$lte !== undefined &&
    ageQuery.$gte > ageQuery.$lte
  ) {
    throw new AppError('minAge cannot be greater than maxAge', 400);
  }

  if (Object.keys(ageQuery).length > 0) {
    filter.age = ageQuery;
  }

  return filter;
};

const buildSortOption = (sortParam) => {
  if (sortParam === 'marks_asc' || sortParam === 'asc') {
    return { marks: 1, createdAt: -1 };
  }
  if (sortParam === 'marks_desc' || sortParam === 'desc') {
    return { marks: -1, createdAt: -1 };
  }
  return { createdAt: -1 };
};

const getOverviewStats = async () => {
  const [aggregationResult, departments] = await Promise.all([
    Student.aggregate([
      {
        $group: {
          _id: null,
          totalStudents: { $sum: 1 },
          averageMarks: { $avg: '$marks' },
          highestMarks: { $max: '$marks' },
        },
      },
    ]),
    Student.distinct('department'),
  ]);

  const summary = aggregationResult[0] || {
    totalStudents: 0,
    averageMarks: 0,
    highestMarks: 0,
  };

  return {
    totalStudents: summary.totalStudents,
    totalDepartments: departments.length,
    averageMarks: summary.totalStudents > 0 ? Number(summary.averageMarks.toFixed(2)) : 0,
    highestMarks: summary.totalStudents > 0 ? summary.highestMarks : 0,
    departments: departments.sort((a, b) => a.localeCompare(b)),
  };
};

const createStudent = async (req, res, next) => {
  try {
    const { name, email, age, marks, city, department } = req.body;

    const student = await Student.create({
      name,
      email,
      age,
      marks,
      city,
      department,
    });

    res.status(201).json({
      success: true,
      message: 'Student created successfully',
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

const getAllStudents = async (req, res, next) => {
  try {
    const filter = buildStudentFilter(req.query);
    const sortOption = buildSortOption(req.query.sort);

    const [students, stats] = await Promise.all([
      Student.find(filter).sort(sortOption),
      getOverviewStats(),
    ]);

    res.status(200).json({
      success: true,
      count: students.length,
      data: students,
      stats,
    });
  } catch (error) {
    next(error);
  }
};

const getStudentById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError('Invalid student ID format', 400));
    }

    const student = await Student.findById(id);
    if (!student) {
      return next(new AppError('Student not found', 404));
    }

    res.status(200).json({
      success: true,
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

const updateStudent = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError('Invalid student ID format', 400));
    }

    const allowedFields = ['name', 'email', 'age', 'marks', 'city', 'department'];
    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return next(new AppError('Please provide at least one field to update', 400));
    }

    const student = await Student.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!student) {
      return next(new AppError('Student not found', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Student updated successfully',
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

const deleteStudent = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError('Invalid student ID format', 400));
    }

    const student = await Student.findByIdAndDelete(id);
    if (!student) {
      return next(new AppError('Student not found', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Student deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
};

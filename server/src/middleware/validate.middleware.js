import { z } from 'zod';

export const validate = (schema) => async (req, res, next) => {
  try {
    if (schema.body) {
      req.body = schema.body.parse(req.body);
    }
    if (schema.query) {
      req.query = schema.query.parse(req.query);
    }
    if (schema.params) {
      req.params = schema.params.parse(req.params);
    }
    next();
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        details: err.errors.map(e => ({ path: e.path.join('.'), message: e.message }))
      });
    }
    return res.status(400).json({ error: 'Invalid request data' });
  }
};

export const schemas = {
  register: {
    body: z.object({
      username: z.string().min(2, 'Username must be at least 2 characters'),
      email: z.string().email('Invalid email address'),
      password: z.string().min(6, 'Password must be at least 6 characters')
    })
  },
  login: {
    body: z.object({
      email: z.string().email('Invalid email address'),
      password: z.string().min(1, 'Password is required')
    })
  },
  updateProfile: {
    body: z.object({
      username: z.string().min(2, 'Username must be at least 2 characters'),
      email: z.string().email('Invalid email address')
    })
  },
  createComplaint: {
    body: z.object({
      title: z.string().min(3, 'Title must be at least 3 characters'),
      description: z.string().min(10, 'Description must be at least 10 characters'),
      category_id: z.number().int().positive('Valid category ID required'),
      ward_id: z.number().int().positive('Valid ward ID required'),
      locality_id: z.number().int().positive('Valid locality ID required'),
      visibility: z.enum(['public', 'private']).default('public')
    })
  },
  updateStatus: {
    params: z.object({
      id: z.string().regex(/^\d+$/, 'Invalid complaint ID')
    }),
    body: z.object({
      status: z.enum([
        'Submitted',
        'Under Review',
        'Assigned',
        'In Progress',
        'Resolved – Awaiting Citizen Verification',
        'Verified Resolved',
        'Reopened',
        'Rejected'
      ]),
      remarks: z.string().min(1, 'Remarks/notes are required')
    })
  },
  forwardComplaint: {
    params: z.object({
      id: z.string().regex(/^\d+$/, 'Invalid complaint ID')
    }),
    body: z.object({
      department_id: z.number().int().positive('Valid department ID required'),
      reason: z.string().min(3, 'Forwarding reason is required')
    })
  },
  submitReview: {
    params: z.object({
      id: z.string().regex(/^\d+$/, 'Invalid complaint ID')
    }),
    body: z.object({
      rating: z.number().int().min(1).max(5).optional(),
      comment: z.string().min(2, 'Comment is required'),
      isResolved: z.boolean()
    })
  },
  adminUpdateComplaint: {
    params: z.object({
      id: z.string().regex(/^\d+$/, 'Invalid complaint ID')
    }),
    body: z.object({
      citizen_id: z.number().int().positive('Valid citizen is required'),
      category_id: z.number().int().positive('Valid category is required'),
      department_id: z.number().int().positive('Valid department is required'),
      title: z.string().min(3, 'Title must be at least 3 characters'),
      description: z.string().min(10, 'Description must be at least 10 characters'),
      visibility: z.enum(['public', 'private']),
      status: z.enum([
        'Submitted',
        'Under Review',
        'Assigned',
        'In Progress',
        'Resolved – Awaiting Citizen Verification',
        'Verified Resolved',
        'Reopened',
        'Rejected'
      ]),
      ward_id: z.number().int().positive('Valid ward is required'),
      locality_id: z.number().int().positive('Valid locality is required'),
      original_deadline: z.string().nullable().optional()
    })
  },
  adminUpdateUser: {
    params: z.object({
      id: z.string().regex(/^\d+$/, 'Invalid user ID')
    }),
    body: z.object({
      username: z.string().min(2, 'Username must be at least 2 characters'),
      email: z.string().email('Invalid email address'),
      role: z.string().min(2, 'Role is required'),
      password: z
        .union([
          z.literal(''),
          z.string().min(6, 'Password must be at least 6 characters')
        ])
        .optional()
    })
  }
};

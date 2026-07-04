import { useState, useEffect } from 'react';
import { Plus, AlertTriangle } from 'lucide-react';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { coursesService, formatCurrency, formatDate } from '../services/api';
import { useToast } from '../context/ToastContext';

const levels = ['Beginner', 'Intermediate', 'Advanced'];

const emptyForm = {
  title: '',
  description: '',
  instructor: '',
  duration: '',
  price: '',
  level: 'Beginner',
  status: 'draft',
};

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteModal, setDeleteModal] = useState(null);
  const [editingCourse, setEditingCourse] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const { addToast } = useToast();

  const loadCourses = async () => {
    try {
      const data = await coursesService.getAll();
      setCourses(data);
    } catch (err) {
      addToast('Failed to load courses', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadCourses(); }, []);

  const openCreate = () => {
    setEditingCourse(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (course) => {
    setEditingCourse(course);
    setForm({
      title: course.title,
      description: course.description,
      instructor: course.instructor,
      duration: course.duration,
      price: String(course.price),
      level: course.level,
      status: course.status,
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.title.trim() || !form.instructor.trim()) {
      addToast('Title and instructor are required', 'error');
      return;
    }
    setSaving(true);
    try {
      if (editingCourse) {
        await coursesService.update(editingCourse.id, form);
        addToast('Course updated successfully', 'success');
      } else {
        await coursesService.create(form);
        addToast('Course created successfully', 'success');
      }
      setModalOpen(false);
      loadCourses();
    } catch (err) {
      addToast(err.message || 'Failed to save course', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal) return;
    setSaving(true);
    try {
      await coursesService.delete(deleteModal.id);
      addToast('Course deleted successfully', 'success');
      setDeleteModal(null);
      loadCourses();
    } catch (err) {
      addToast(err.message || 'Failed to delete course', 'error');
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      key: 'title',
      label: 'Course Title',
      render: (val) => (
        <span style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>{val}</span>
      ),
    },
    { key: 'instructor', label: 'Instructor' },
    { key: 'duration', label: 'Duration' },
    {
      key: 'level',
      label: 'Level',
      render: (val) => {
        const levelColors = {
          Beginner: 'badge-success',
          Intermediate: 'badge-info',
          Advanced: 'badge-warning',
        };
        return <span className={`badge ${levelColors[val] || 'badge-primary'}`}>{val}</span>;
      },
    },
    {
      key: 'price',
      label: 'Price',
      render: (val) => (
        <span style={{ fontWeight: 600, color: 'var(--color-accent-light)' }}>
          {formatCurrency(val)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (val) => {
        const statusColors = {
          published: 'badge-success',
          draft: 'badge-warning',
          archived: 'badge-danger',
        };
        return <span className={`badge ${statusColors[val] || 'badge-primary'}`}>{val}</span>;
      },
    },
  ];

  if (loading) {
    return (
      <div className="page-wrapper">
        <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-16)' }}>
          <div style={{ width: 40, height: 40, border: '3px solid var(--color-border)', borderTopColor: 'var(--color-primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper animate-fade-in">
      <div className="page-header">
        <div className="page-header-info">
          <h1>Courses</h1>
          <p>Manage your educational courses and programs</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          <Plus size={18} /> Add Course
        </button>
      </div>

      <DataTable
        columns={columns}
        data={courses}
        onEdit={openEdit}
        onDelete={(row) => setDeleteModal(row)}
        searchPlaceholder="Search courses..."
      />

      {/* Create / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingCourse ? 'Edit Course' : 'Add New Course'}
        size="lg"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : editingCourse ? 'Update Course' : 'Create Course'}
            </button>
          </>
        }
      >
        <div className="form-group">
          <label className="form-label" htmlFor="course-title">Course Title *</label>
          <input
            id="course-title"
            className="form-input"
            placeholder="Enter course title"
            value={form.title}
            onChange={e => setForm({ ...form, title: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="course-desc">Description</label>
          <textarea
            id="course-desc"
            className="form-textarea"
            placeholder="Enter course description"
            value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })}
          />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label" htmlFor="course-instructor">Instructor *</label>
            <input
              id="course-instructor"
              className="form-input"
              placeholder="Instructor name"
              value={form.instructor}
              onChange={e => setForm({ ...form, instructor: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="course-duration">Duration</label>
            <input
              id="course-duration"
              className="form-input"
              placeholder="e.g., 8 weeks"
              value={form.duration}
              onChange={e => setForm({ ...form, duration: e.target.value })}
            />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label" htmlFor="course-price">Price (USD)</label>
            <input
              id="course-price"
              type="number"
              step="0.01"
              min="0"
              className="form-input"
              placeholder="0.00"
              value={form.price}
              onChange={e => setForm({ ...form, price: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="course-level">Level</label>
            <select
              id="course-level"
              className="form-select"
              value={form.level}
              onChange={e => setForm({ ...form, level: e.target.value })}
            >
              {levels.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="course-status">Status</label>
          <select
            id="course-status"
            className="form-select"
            value={form.status}
            onChange={e => setForm({ ...form, status: e.target.value })}
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteModal}
        onClose={() => setDeleteModal(null)}
        title="Delete Course"
        size="sm"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setDeleteModal(null)}>Cancel</button>
            <button className="btn btn-danger" onClick={handleDelete} disabled={saving}>
              {saving ? 'Deleting...' : 'Delete'}
            </button>
          </>
        }
      >
        <div className="delete-confirm">
          <div className="delete-confirm-icon">
            <AlertTriangle size={24} />
          </div>
          <p className="delete-confirm-text">
            Are you sure you want to delete{' '}
            <span className="delete-confirm-name">"{deleteModal?.title}"</span>?
          </p>
          <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)', marginTop: 'var(--space-2)' }}>
            This action cannot be undone.
          </p>
        </div>
      </Modal>
    </div>
  );
}

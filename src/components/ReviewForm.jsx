
import { useState } from 'react';
import { FaStar, FaTimes } from 'react-icons/fa';
import { addNotification } from '../utils/notifications';

function readReviews() {
  try {
    const data = JSON.parse(localStorage.getItem('kaamReviews') || '[]');
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function ReviewForm({ task, currentUser, onClose, onSubmitted }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');

  function submitReview(e) {
    e.preventDefault();

    if (!comment.trim()) {
      setError('Please write a review before submitting.');
      return;
    }

    if (comment.trim().length < 5) {
      setError('Review must contain at least 5 characters.');
      return;
    }

    const allTasks = (() => {
      try {
        return JSON.parse(localStorage.getItem('kaamTasks') || '[]');
      } catch {
        return [];
      }
    })();

    const latestTask = allTasks.find(
      item => String(item.id) === String(task.id)
    );

    if (
      !latestTask ||
      latestTask.status !== 'Completed' ||
      latestTask.clientEmail?.toLowerCase() !== currentUser.email?.toLowerCase() ||
      latestTask.assignedWorkerEmail?.toLowerCase() !== task.assignedWorkerEmail?.toLowerCase()
    ) {
      setError('This task is not eligible for a review.');
      return;
    }

    const reviews = readReviews();

    const alreadyReviewed = reviews.some(
      review =>
        String(review.taskId) === String(task.id) &&
        review.clientEmail?.toLowerCase() === currentUser.email?.toLowerCase()
    );

    if (alreadyReviewed) {
      setError('You have already reviewed this task.');
      return;
    }

    const newReview = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      taskId: task.id,
      taskTitle: task.title,
      clientEmail: currentUser.email.toLowerCase(),
      clientName: currentUser.name || 'KAAM Client',
      workerEmail: task.assignedWorkerEmail.toLowerCase(),
      workerName: task.assignedWorkerName || 'KAAM Worker',
      rating,
      comment: comment.trim(),
      createdAt: new Date().toISOString()
    };

    reviews.push(newReview);

    localStorage.setItem('kaamReviews', JSON.stringify(reviews));

    addNotification({
      recipientEmail: newReview.workerEmail,
      title: 'New Worker Review',
      message: `${newReview.clientName} gave you ${rating} out of 5 stars for "${task.title}".`,
      type: 'review'
    });

    onSubmitted?.();
  }

  return (
    <div
      className="dashboard-section mt-3"
      style={{ maxWidth: '600px' }}
    >
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h5 className="fw-bold mb-1">Rate Worker</h5>
          <p className="text-muted small mb-0">
            Share your experience with {task.assignedWorkerName || 'this worker'}.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-sm btn-outline-secondary"
          onClick={onClose}
          aria-label="Close review form"
        >
          <FaTimes />
        </button>
      </div>

      <form onSubmit={submitReview}>
        <label className="form-label fw-semibold">Your Rating</label>

        <div className="d-flex gap-2 mb-3">
          {[1, 2, 3, 4, 5].map(value => (
            <button
              key={value}
              type="button"
              onClick={() => setRating(value)}
              aria-label={`Rate ${value} stars`}
              style={{
                border: 'none',
                background: 'transparent',
                padding: '3px',
                cursor: 'pointer',
                color: value <= rating ? '#F5B301' : '#CBD5E1',
                fontSize: '27px'
              }}
            >
              <FaStar />
            </button>
          ))}
          <span className="align-self-center small text-muted">
            {rating}/5
          </span>
        </div>

        <label className="form-label fw-semibold">Write Your Review</label>
        <textarea
          className="form-control mb-3"
          rows="4"
          value={comment}
          onChange={e => setComment(e.target.value)}
          placeholder="How was your experience with this worker?"
          maxLength={1000}
          required
        />

        {error && (
          <div className="alert alert-danger py-2">
            {error}
          </div>
        )}

        <div className="d-flex gap-2">
          <button type="submit" className="btn btn-success">
            Submit Review
          </button>

          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={onClose}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default ReviewForm;

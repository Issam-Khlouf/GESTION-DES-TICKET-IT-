
// frontend (React) - affichage et ajout de commentaire
import React, { useEffect, useState } from 'react';
import { Timeline, Avatar, Input, Button, message } from 'antd';

const TicketComments = ({ ticketId }) => {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    fetch(`http://localhost:5003/api/tickets/${ticketId}`)
      .then(res => res.json())
      .then(data => setComments(data.comments || []));
  }, [ticketId]);

  const handleCommentSubmit = async () => {
    if (!newComment.trim()) return;

    try {
      const res = await fetch(`http://localhost:5003/api/tickets/${ticketId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: newComment })
      });

      if (!res.ok) throw new Error('Erreur lors de l\'ajout');

      const comment = await res.json();
      setComments([...comments, comment]);
      setNewComment('');
      message.success('Commentaire ajouté avec succès');
    } catch (err) {
      console.error(err);
      message.error('Erreur lors de l\'ajout du commentaire');
    }
  };

  return (
    <div>
      <Timeline>
        {comments.map((comment, index) => (
          <Timeline.Item key={index}>
            <div className="comment">
              <div className="comment-header" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Avatar>{comment.user?.name?.[0]?.toUpperCase() || 'U'}</Avatar>
                <strong>{comment.user?.name || 'Utilisateur'}</strong>
                <span>{new Date(comment.created_at).toLocaleString()}</span>
              </div>
              <div className="comment-content" style={{ marginTop: '5px' }}>
                {comment.content}
              </div>
            </div>
          </Timeline.Item>
        ))}
      </Timeline>

      <Input.TextArea
        rows={3}
        value={newComment}
        onChange={e => setNewComment(e.target.value)}
        placeholder="Ajouter un commentaire"
      />
      <Button type="primary" onClick={handleCommentSubmit} style={{ marginTop: '10px' }}>
        Envoyer
      </Button>
    </div>
  );
};

export default TicketComments;

import React, { useState } from 'react';
import { Timeline, Input, Button, message } from 'antd';
import { SendOutlined } from '@ant-design/icons';
import axios from 'axios';
import './Comments.css';

const { TextArea } = Input;

const Comments = ({ ticketId, comments = [], onCommentAdded }) => {
  const [newComment, setNewComment] = useState('');
  const [sendingComment, setSendingComment] = useState(false);

  // Récupérer l'utilisateur du localStorage
  const userStr = localStorage.getItem('currentUser');
  const user = userStr ? JSON.parse(userStr) : null;

  const handleCommentSubmit = async () => {
    if (!user) {
      message.error('Veuillez vous connecter pour ajouter un commentaire');
      return;
    }

    if (!newComment.trim()) {
      message.warning('Veuillez entrer un commentaire');
      return;
    }

    try {
      setSendingComment(true);
      console.log('Envoi du commentaire:', {
        ticket_id: parseInt(ticketId),
        user_id: user.id,
        content: newComment.trim()
      });

      const response = await axios.post('http://localhost:5003/api/comments', {
        ticket_id: parseInt(ticketId),
        user_id: user.id,
        content: newComment.trim()
      });

      console.log('Réponse du serveur:', response.data);

      setNewComment('');
      message.success('Commentaire ajouté avec succès');
      
      // Notifier le composant parent du nouveau commentaire
      if (onCommentAdded) {
        onCommentAdded(response.data);
      }
    } catch (error) {
      console.error('Erreur complète:', error);
      const errorMessage = error.response?.data?.error || 'Erreur lors de l\'ajout du commentaire';
      console.error('Message d\'erreur:', errorMessage);
      message.error(errorMessage);
    } finally {
      setSendingComment(false);
    }
  };

  return (
    <div className="comments-section">
      <h3>Commentaires</h3>
      {comments.length > 0 ? (
        <Timeline>
          {comments.map((comment, index) => (
            <Timeline.Item key={comment.id || index}>
              <div>
                <strong>{comment.firstName} {comment.lastName}</strong>
                <small style={{ marginLeft: '8px', color: '#666' }}>
                  {new Date(comment.created_at).toLocaleString()}
                </small>
              </div>
              <p>{comment.content}</p>
            </Timeline.Item>
          ))}
        </Timeline>
      ) : (
        <p>Aucun commentaire pour le moment</p>
      )}

      <div className="comment-input">
        <TextArea
          rows={4}
          value={newComment}
          onChange={e => setNewComment(e.target.value)}
          placeholder="Ajouter un commentaire..."
        />
        <Button
          type="primary"
          icon={<SendOutlined />}
          onClick={handleCommentSubmit}
          loading={sendingComment}
          style={{ marginTop: '10px' }}
        >
          Envoyer
        </Button>
      </div>
    </div>
  );
};

export default Comments; 
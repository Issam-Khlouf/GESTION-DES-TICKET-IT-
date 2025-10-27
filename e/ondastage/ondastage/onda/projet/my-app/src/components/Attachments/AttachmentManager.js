import React, { useEffect, useState } from 'react';
import { List, Button, Upload, message } from 'antd';
import { PaperClipOutlined, UploadOutlined } from '@ant-design/icons';

const API_BASE = 'http://localhost:5003';

const AttachmentManager = ({ ticketId, commentId, canUpload = true }) => {
  const [attachments, setAttachments] = useState([]);
  const [fileList, setFileList] = useState([]);
  const [uploading, setUploading] = useState(false);

  // Déterminer l'URL d'API selon le contexte
  const getApiUrl = () => {
    if (ticketId) return `${API_BASE}/api/tickets/${ticketId}/attachments`;
    if (commentId) return `${API_BASE}/api/comments/${commentId}/attachments`;
    return null;
  };

  // Charger les pièces jointes
  const fetchAttachments = async () => {
    const url = getApiUrl();
    if (!url) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setAttachments(data);
    } catch (err) {
      message.error('Erreur lors du chargement des pièces jointes');
    }
  };

  useEffect(() => {
    fetchAttachments();
    // eslint-disable-next-line
  }, [ticketId, commentId]);

  const getUserAndToken = () => {
    let user = null;
    let token = null;
    try {
      user = JSON.parse(localStorage.getItem('currentUser')) || JSON.parse(localStorage.getItem('user'));
    } catch (e) {
      user = null;
    }
    token = localStorage.getItem('token');
    return { user, token };
  };

  // Upload de plusieurs fichiers
  const handleUpload = async ({ file, onSuccess, onError }) => {
    try {
      const apiUrl = getApiUrl();
      if (!apiUrl) {
        throw new Error('URL de l\'API non définie');
      }

      if (!fileList.length) {
        throw new Error('Aucun fichier à télécharger');
      }

      const { user, token } = getUserAndToken();
      console.log('Upload debug:', { user, token, apiUrl, file });
      if (!user || !token) {
        message.error('Veuillez vous connecter pour ajouter une pièce jointe.');
        return;
      }
      if (!user.id) {
        message.error('Impossible de trouver l\'identifiant utilisateur. Veuillez vous reconnecter.');
        return;
      }

      const formData = new FormData();
      formData.append('files', file);
      formData.append('userId', user.id);

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      // Vérifier si la réponse est en JSON
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Réponse invalide du serveur');
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Erreur lors de l\'upload');
      }

      onSuccess();
      message.success('Fichier téléchargé avec succès');
      fetchAttachments();
    } catch (error) {
      console.error('Erreur upload:', error);
      onError();
      message.error(error.message || 'Erreur lors du téléchargement du fichier');
    }
  };

  const uploadProps = {
    name: 'files',
    multiple: true,
    action: getApiUrl(),
    headers: {
      Authorization: (() => {
        const { token } = getUserAndToken();
        return token ? `Bearer ${token}` : '';
      })()
    },
    beforeUpload: (file) => {
      // Vérification du type de fichier
      const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      if (!allowedTypes.includes(file.type)) {
        message.error('Type de fichier non supporté. Formats acceptés : JPEG, PNG, PDF, Word');
        return Upload.LIST_IGNORE;
      }

      // Vérification de la taille (5MB max)
      const isLt5M = file.size / 1024 / 1024 < 5;
      if (!isLt5M) {
        message.error('Le fichier ne doit pas dépasser 5MB');
        return Upload.LIST_IGNORE;
      }

      return true;
    },
    onChange(info) {
      setFileList(info.fileList);
    },
    onRemove: (file) => {
      const index = fileList.indexOf(file);
      const newFileList = fileList.slice();
      newFileList.splice(index, 1);
      setFileList(newFileList);
    },
    customRequest: handleUpload
  };

  return (
    <div style={{ marginTop: 16 }}>
      <strong>Pièces jointes :</strong>
      <List
        dataSource={attachments}
        locale={{ emptyText: 'Aucune pièce jointe' }}
        renderItem={file => (
          <List.Item>
            <Button
              type="link"
              icon={<PaperClipOutlined />}
              href={`${API_BASE}/uploads/${file.file_path}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              {file.file_name}
            </Button>
          </List.Item>
        )}
      />
      {canUpload && (
        <>
          <Upload {...uploadProps}>
            <Button icon={<UploadOutlined />}>Ajouter des fichiers</Button>
          </Upload>
          <Button
            type="primary"
            onClick={() => {}}
            disabled={fileList.length === 0}
            loading={uploading}
            style={{ marginTop: 8 }}
          >
            Envoyer
          </Button>
        </>
      )}
    </div>
  );
};

export default AttachmentManager; 
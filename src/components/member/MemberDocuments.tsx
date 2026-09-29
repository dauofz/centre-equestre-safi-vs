import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, 
  Upload, 
  Download, 
  Trash2, 
  Plus, 
  CheckCircle2, 
  AlertTriangle,
  Clock,
  Search,
  Eye,
  FileUp,
  Loader2,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { cn } from '../../lib/utils';
import { useNotifications } from '../../context/NotificationContext';
import { collection, query, where, onSnapshot, addDoc, serverTimestamp, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { uploadAsset } from '../../services/storageService';
import { MemberDocument, OperationType } from '../../types';
import { handleFirestoreError } from '../../integration/firebase/error_handler';

export const MemberDocuments = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [isUploading, setIsUploading] = useState(false);
  const [documents, setDocuments] = useState<MemberDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  
  const { showNotification } = useNotifications();
  
  // Form State
  const initialFormState = {
    title: '',
    category: 'other' as MemberDocument['category'],
    expiry: '',
  };
  const [newDoc, setNewDoc] = useState(initialFormState);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'member_documents'), 
      where('memberId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(q, (snap) => {
      const docs = snap.docs.map(d => ({ id: d.id, ...d.data() } as MemberDocument));
      setDocuments(docs);
      setLoading(false);
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, 'member_documents');
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedFile || !newDoc.title) return;

    // Check file size (Cloudinary limit is 10MB for free plan)
    const MAX_SIZE = 10 * 1024 * 1024; // 10MB
    if (selectedFile.size > MAX_SIZE) {
      showNotification({ 
        message: t('members.fileTooLarge', { size: (selectedFile.size / (1024 * 1024)).toFixed(2) }), 
        type: 'error' 
      });
      return;
    }

    setIsUploading(true);
    try {
      const { url } = await uploadAsset(selectedFile, `members/${user.uid}/documents`);
      
      await addDoc(collection(db, 'member_documents'), {
        memberId: user.uid,
        title: newDoc.title,
        category: newDoc.category,
        status: 'pending',
        expiry: newDoc.expiry || null,
        fileUrl: url,
        fileType: selectedFile.type,
        size: `${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB`,
        uploadedAt: serverTimestamp()
      });

      showNotification({ message: t('members.documentUploadSuccess') });
      handleCloseModal();
    } catch (err) {
      console.error("Upload error:", err);
      showNotification({ message: t('members.documentUploadError'), type: 'error' });
    } finally {
      setIsUploading(false);
    }
  };

  const handleCloseModal = () => {
    setIsUploadModalOpen(false);
    setNewDoc(initialFormState);
    setSelectedFile(null);
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t('common.confirm_delete'))) return;
    try {
      await deleteDoc(doc(db, 'member_documents', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `member_documents/${id}`);
    }
  };

  const filteredDocs = documents.filter(d => 
    d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const expiredDocs = documents.filter(d => d.status === 'expired');

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h2 className="text-4xl font-serif italic text-olive">{t('modals.myDocuments')}</h2>
          <p className="text-sm text-olive/40 font-bold uppercase tracking-widest">{t('modals.manageDocumentsDesc')}</p>
        </div>
        <div className="flex gap-4">
          <div className="relative group flex-1 md:w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 group-hover:text-gold transition-colors" />
            <input 
              type="text" 
              placeholder={t('common.search') || "Rechercher un document..."}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-olive/5 rounded-2xl py-4 pl-12 pr-6 text-xs font-bold text-olive focus:ring-2 focus:ring-gold/20 focus:border-gold transition-all shadow-xl shadow-olive/5"
            />
          </div>
          <Button 
            onClick={() => setIsUploadModalOpen(true)}
            className="bg-olive hover:bg-gold text-white shadow-xl shadow-olive/10 px-8 py-4 rounded-2xl group flex items-center shrink-0"
          >
            <FileUp className="w-5 h-5 mr-2" /> 
            <span className="hidden sm:inline">{t('common.upload')}</span>
          </Button>
        </div>
      </div>

      {/* Alert if documents are missing or expired */}
      <AnimatePresence>
        {expiredDocs.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-rose-50 border-2 border-rose-100 p-8 rounded-[40px] flex items-start gap-6 shadow-xl shadow-rose-500/5"
          >
            <div className="w-14 h-14 bg-rose-500 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-lg shadow-rose-500/20">
                <AlertTriangle className="w-7 h-7" />
            </div>
            <div className="space-y-2">
                <h4 className="text-xl font-serif italic text-rose-900">{t('members.expiredDocumentsTitle')}</h4>
                <p className="text-rose-900/60 font-medium">
                  {t('members.expiredDocumentsDesc', { count: expiredDocs.length })}
                </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Grid of documents */}
      {loading ? (
        <div className="py-24 flex flex-col items-center justify-center gap-4 text-olive/20">
          <Loader2 className="w-12 h-12 animate-spin" />
          <p className="font-bold uppercase tracking-widest text-[10px]">{t('common.loadingDocuments')}</p>
        </div>
      ) : filteredDocs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDocs.map((doc, idx) => (
            <motion.div 
              key={doc.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="group bg-white p-8 rounded-[40px] border border-olive/5 shadow-xl hover:shadow-2xl hover:border-gold/20 transition-all duration-500 flex flex-col h-full"
            >
                <div className="flex items-start justify-between mb-8">
                  <div className={cn(
                    "w-16 h-16 rounded-[24px] flex items-center justify-center text-2xl transition-all group-hover:scale-110",
                    doc.status === 'valid' ? 'bg-green-50 text-green-500' : 
                    doc.status === 'expired' ? 'bg-rose-50 text-rose-500' : 'bg-gold/10 text-gold'
                  )}>
                    <FileText className="w-8 h-8" />
                  </div>
                  <div className={cn(
                    "px-4 py-1.5 rounded-full text-[8px] font-black uppercase tracking-widest border",
                    doc.status === 'valid' ? 'bg-green-50 border-green-100 text-green-600' : 
                    doc.status === 'expired' ? 'bg-rose-50 border-rose-100 text-rose-600' : 'bg-gold/10 border-gold/10 text-gold'
                  )}>
                    {doc.status === 'valid' ? t('common.status_valid') : doc.status === 'expired' ? t('common.status_expired') : t('common.status_pending')}
                  </div>
                </div>

                <div className="flex-1 space-y-2">
                  <h4 className="text-xl font-serif italic text-olive leading-snug group-hover:text-gold transition-colors">{doc.title}</h4>
                  <p className="text-[10px] font-black uppercase tracking-widest text-olive/20">{t(doc.category)} • {doc.size}</p>
                </div>

                <div className="mt-8 pt-6 border-t border-olive/5 flex items-center justify-between">
                  {doc.expiry && (
                    <p className="text-[9px] font-bold text-olive/30 uppercase tracking-widest">
                      {doc.status === 'expired' ? `${t('common.expiredOn')}: ` : `${t('common.expiresOn')}: `} 
                      <span className={cn(doc.status === 'expired' ? 'text-rose-500' : 'text-olive/60')}>{doc.expiry}</span>
                    </p>
                  )}
                  <div className="flex gap-2">
                    <button 
                      onClick={() => window.open(doc.fileUrl, '_blank')}
                      className="p-3 bg-cream rounded-xl text-olive/30 hover:text-gold hover:bg-gold/5 transition-all"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => {
                        const link = document.createElement('a');
                        link.href = doc.fileUrl;
                        link.download = doc.title;
                        link.click();
                      }}
                      className="p-3 bg-cream rounded-xl text-olive/30 hover:text-gold hover:bg-gold/5 transition-all"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDelete(doc.id)}
                      className="p-3 bg-cream rounded-xl text-olive/30 hover:text-rose-500 hover:bg-rose-50 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
            </motion.div>
          ))}

          <button 
            onClick={() => setIsUploadModalOpen(true)}
            className="bg-cream/30 border-2 border-dashed border-olive/10 rounded-[40px] p-8 flex flex-col items-center justify-center min-h-[300px] gap-4 hover:border-gold hover:bg-white transition-all group"
          >
            <div className="w-16 h-16 bg-white rounded-[24px] flex items-center justify-center text-olive/20 group-hover:text-gold shadow-sm transition-all text-2xl font-bold">
               +
            </div>
            <p className="text-xs font-black uppercase tracking-widest text-olive/20 group-hover:text-gold transition-all">{t('modals.addDocument')}</p>
          </button>
        </div>
      ) : (
        <div className="py-24 text-center bg-white rounded-[50px] border-2 border-dashed border-olive/10">
          <FileText className="w-16 h-16 text-olive/10 mx-auto mb-6" />
          <h3 className="text-2xl font-serif italic text-olive">{t('members.noDocumentsFound')}</h3>
          <p className="text-olive/40 mt-2">{t('members.noDocumentsDesc')}</p>
          <Button onClick={() => setIsUploadModalOpen(true)} className="mt-8 bg-olive text-white rounded-full">
            {t('members.uploadFirstDocument')}
          </Button>
        </div>
      )}

      {/* Upload Modal */}
      <AnimatePresence>
        {isUploadModalOpen && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleCloseModal}
              className="absolute inset-0 bg-olive/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-xl bg-white rounded-[48px] shadow-2xl overflow-hidden p-10 md:p-14"
            >
              <button 
                onClick={handleCloseModal}
                className="absolute top-8 right-8 p-3 hover:bg-cream rounded-2xl transition-colors"
              >
                <X className="w-6 h-6 text-olive/40" />
              </button>

              <h3 className="text-3xl font-serif italic text-olive mb-8">{t('modals.uploadDocumentTitle')}</h3>

              <form onSubmit={handleUpload} className="space-y-8">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-olive/40 ml-4">{t('modals.documentTitleLabel')}</label>
                  <input 
                    required
                    type="text" 
                    value={newDoc.title}
                    onChange={e => setNewDoc({...newDoc, title: e.target.value})}
                    placeholder={t('modals.documentTitlePlaceholder') || "Ex : Assurance RC 2024, Certificat médical..."}
                    className="w-full bg-cream rounded-2xl px-6 py-4 border-none focus:ring-2 focus:ring-olive/10"
                  />
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-olive/40 ml-4">{t('common.category')}</label>
                    <select 
                      value={newDoc.category}
                      onChange={e => setNewDoc({...newDoc, category: e.target.value as any})}
                      className="w-full bg-cream rounded-2xl px-6 py-4 border-none focus:ring-2 focus:ring-olive/10"
                    >
                      <option value="assurance">{t('common.assurance')}</option>
                      <option value="sante">{t('common.sante')}</option>
                      <option value="licence">{t('common.licence')}</option>
                      <option value="other">{t('common.other')}</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-olive/40 ml-4">{t('common.expiryDate')}</label>
                    <input 
                      type="date" 
                      value={newDoc.expiry}
                      onChange={e => setNewDoc({...newDoc, expiry: e.target.value})}
                      className="w-full bg-cream rounded-2xl px-6 py-4 border-none focus:ring-2 focus:ring-olive/10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-olive/40 ml-4">{t('common.file')}</label>
                   <div className="relative group">
                     <input 
                        required
                        type="file" 
                        onChange={e => setSelectedFile(e.target.files?.[0] || null)}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        accept=".pdf,.jpg,.jpeg,.png"
                      />
                      <div className="w-full bg-cream border-2 border-dashed border-olive/10 rounded-2xl p-8 text-center group-hover:border-gold group-hover:bg-white transition-all">
                        {selectedFile ? (
                          <div className="flex items-center justify-center gap-3 text-gold">
                             <CheckCircle2 className="w-5 h-5" />
                             <span className="font-bold text-sm truncate max-w-xs">{selectedFile.name}</span>
                          </div>
                        ) : (
                          <div className="space-y-2">
                             <Upload className="w-8 h-8 text-olive/20 mx-auto" />
                             <p className="text-xs font-bold text-olive/40">{t('common.clickOrDragFile')}</p>
                             <p className="text-[10px] text-olive/20">{t('common.allowedFileTypesDesc')}</p>
                          </div>
                        )}
                      </div>
                   </div>
                </div>

                <Button 
                  type="submit" 
                  disabled={isUploading}
                  className="w-full py-6 text-[10px] font-black uppercase tracking-widest bg-olive text-white shadow-2xl shadow-olive/20"
                >
                  {isUploading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : t('modals.uploadDocumentAction')}
                </Button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

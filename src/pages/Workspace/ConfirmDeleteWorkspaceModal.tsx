import React, { useState } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter, Button } from 'reactstrap';
import { toast } from 'react-toastify';
import { deleteWorkspace, Workspace } from '../../apiCaller/workspaces';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';

interface ConfirmDeleteWorkspaceModalProps {
    isOpen: boolean;
    onClose: () => void;
    workspace: Workspace | null;
    companyId: string;
    onSuccess: () => void;
}

const ConfirmDeleteWorkspaceModal: React.FC<ConfirmDeleteWorkspaceModalProps> = ({ isOpen, onClose, workspace, companyId, onSuccess }) => {
    const { t } = useTranslation();
    const [isDeleting, setIsDeleting] = useState(false);
    const queryClient = useQueryClient();
    
    const handleDeleteConfirm = async () => {
        setIsDeleting(true);
        try {
            await deleteWorkspace(companyId, workspace.id);
            queryClient.invalidateQueries({ queryKey: ["workspaces", companyId] });
            toast.success(t('WorkspaceToastDeleteSuccess'));
            onClose();
        } catch (error) {
            toast.error(t('WorkspaceToastDeleteError'));
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <Modal isOpen={isOpen} toggle={onClose} centered>
            <ModalHeader toggle={onClose}>{t('WorkspaceDeleteModalTitle')}</ModalHeader>
            <ModalBody>
                <div className="mt-2 text-center">
                    <lord-icon
                        src="https://cdn.lordicon.com/gsqxdxog.json"
                        trigger="loop"
                        colors="primary:#f7b84b,secondary:#f06548"
                        style={{ width: "100px", height: "100px" }}
                    ></lord-icon>
                    <div className="mt-4 pt-2 fs-15 mx-4 mx-sm-5">
                        <h4>{t('AreYouSure')}</h4>
                        <p className="text-muted mx-4 mb-0">
                            {t('WorkspaceDeleteModalBody', { name: workspace?.name || '' })}
                        </p>
                    </div>
                </div>
            </ModalBody>
            <ModalFooter>
                <div className="hstack gap-2 justify-content-center w-100">
                    <Button color="light" onClick={onClose} disabled={isDeleting}>
                        {t('WorkspaceDeleteModalCancelBtn')}
                    </Button>
                    <Button color="danger" onClick={handleDeleteConfirm} disabled={isDeleting}>
                        {isDeleting ? t('WorkspaceDeleteModalDeletingBtn') : t('WorkspaceDeleteModalConfirmBtn')}
                    </Button>
                </div>
            </ModalFooter>
        </Modal>
    );
};

export default ConfirmDeleteWorkspaceModal;
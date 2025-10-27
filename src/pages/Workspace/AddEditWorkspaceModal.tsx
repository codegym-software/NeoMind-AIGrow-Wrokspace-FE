import React from 'react';
import { Modal, ModalHeader, ModalBody, Form, Row, Col, Label, Input, FormFeedback, ModalFooter, Button } from 'reactstrap';
import * as Yup from "yup";
import { useFormik } from "formik";
import { Workspace, createWorkspace, updateWorkspace } from "../../apiCaller/workspaces";
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import { AxiosError } from 'axios';

interface AddEditWorkspaceModalProps {
    isOpen: boolean;
    toggle: () => void;
    isEdit: boolean;
    workspace: Workspace | null;
    companyId: string;
    onSuccess: () => void;
}

const AddEditWorkspaceModal: React.FC<AddEditWorkspaceModalProps> = ({ isOpen, toggle, isEdit, workspace, companyId, onSuccess }) => {
    const { t } = useTranslation();

    const validation = useFormik({
        enableReinitialize: true,
        initialValues: {
            name: workspace?.name || "",
            description: workspace?.description || "",
        },
        validationSchema: Yup.object({
            name: Yup.string().required(t('WorkspaceFormNameValidation')),
        }),
        onSubmit: async (values) => {
            try {
                if (isEdit && workspace) {
                    await updateWorkspace(companyId, workspace.id, values);
                    toast.success(t('WorkspaceToastUpdateSuccess'));
                } else {
                    await createWorkspace(companyId, values);
                    toast.success(t('WorkspaceToastAddSuccess'));
                }
                toggle();
                onSuccess();
            } catch (error) {
                if (error instanceof AxiosError && error.response?.status === 409) {
                    toast.error(t('WorkspaceToastDuplicateError', { name: values.name }));
                } else {
                    toast.error(t('WorkspaceToastGenericError'));
                }
            }
        },
    });

    return (
        <Modal id="showModal" isOpen={isOpen} toggle={toggle} centered>
            <ModalHeader className="bg-primary-subtle p-3" toggle={toggle}>
                {isEdit ? t('WorkspaceModalEditTitle') : t('WorkspaceModalAddTitle')}
            </ModalHeader>
            <Form className="tablelist-form" onSubmit={(e) => { e.preventDefault(); validation.handleSubmit(); }}>
                <ModalBody>
                    <Row className="g-3">
                        <Col lg={12}>
                            <div>
                                <Label htmlFor="workspace-name" className="form-label">{t('WorkspaceFormNameLabel')}</Label>
                                <Input
                                    name="name"
                                    id="workspace-name"
                                    className="form-control"
                                    placeholder={t('WorkspaceFormNamePlaceholder')}
                                    type="text"
                                    onChange={validation.handleChange}
                                    onBlur={validation.handleBlur}
                                    value={validation.values.name || ""}
                                    invalid={validation.touched.name && !!validation.errors.name}
                                />
                                {validation.touched.name && validation.errors.name ? (
                                    <FormFeedback type="invalid">{validation.errors.name}</FormFeedback>
                                ) : null}
                            </div>
                        </Col>
                        <Col lg={12}>
                            <div>
                                <Label htmlFor="description" className="form-label">{t('WorkspaceFormDescriptionLabel')}</Label>
                                <Input
                                    name="description"
                                    id="description"
                                    className="form-control"
                                    placeholder={t('WorkspaceFormDescriptionPlaceholder')}
                                    type="textarea"
                                    rows={4}
                                    onChange={validation.handleChange}
                                    onBlur={validation.handleBlur}
                                    value={validation.values.description || ""}
                                />
                            </div>
                        </Col>
                    </Row>
                </ModalBody>
                <ModalFooter>
                    <div className="hstack gap-2 justify-content-end">
                        <Button color="light" onClick={toggle} disabled={validation.isSubmitting}>{t('WorkspaceFormCloseBtn')}</Button>
                        <Button type="submit" color="success" disabled={validation.isSubmitting}>
                            {validation.isSubmitting ? 
                                (isEdit ? t('WorkspaceFormUpdatingBtn') : t('WorkspaceFormAddingBtn')) : 
                                (isEdit ? t('WorkspaceFormUpdateBtn') : t('WorkspaceFormAddBtn'))
                            }
                        </Button>
                    </div>
                </ModalFooter>
            </Form>
        </Modal>
    );
};

export default AddEditWorkspaceModal;
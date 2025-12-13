import React from "react";
import { useParams } from "react-router-dom";
import { Spinner, Card, CardBody, Row, Col, Progress } from "reactstrap";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { getWorkspaceById, Workspace, getProjectsByWorkspaceId, getWorkspaceMembers } from "../../apiCaller/workspaceDetails";

const OverviewTab = () => {
    const { t } = useTranslation();
    const { workspaceId } = useParams<{ workspaceId: string }>();

    const {
        data: workspace,
        isLoading,
        error,
    } = useQuery<Workspace>({
        queryKey: ["workspace", workspaceId],
        queryFn: () => getWorkspaceById(workspaceId!),
        enabled: !!workspaceId,
    });

    // Fetch projects
    const { data: projects = [] } = useQuery({
        queryKey: ["workspace-projects", workspaceId],
        queryFn: () => getProjectsByWorkspaceId(workspaceId!),
        enabled: !!workspaceId,
    });

    // Fetch members
    const { data: members = [] } = useQuery({
        queryKey: ["workspace-members", workspaceId],
        queryFn: () => getWorkspaceMembers(workspaceId!),
        enabled: !!workspaceId,
    });

    // Calculate stats
    const activeProjects = projects.filter(p => p.status?.toLowerCase() === 'active').length;
    
    // Calculate workspace age in days
    const workspaceAge = workspace?.createdAt 
        ? Math.floor((new Date().getTime() - new Date(workspace.createdAt).getTime()) / (1000 * 60 * 60 * 24))
        : 0;

    if (isLoading) {
        return (
            <div className="text-center py-5">
                <Spinner color="primary" />
                <p className="mt-2 text-muted">{t('LoadingWorkspace')}</p>
            </div>
        );
    }

    if (error || !workspace) {
        return (
            <div className="alert alert-danger text-center my-4">
                <i className="ri-error-warning-line me-2" />
                {t('FailedLoadWorkspaceDetails')}
            </div>
        );
    }

    return (
        <div className="px-4 py-4">
            {/* Quick Stats Cards */}
            <Row className="g-4 mb-4">
                {/* Total Projects */}
                <Col xl={3} md={6}>
                    <Card className="card-animate">
                        <CardBody>
                            <div className="d-flex align-items-center">
                                <div className="flex-grow-1">
                                    <p className="text-uppercase fw-medium text-muted mb-0">
                                        {t('TotalProjects') || 'Total Projects'}
                                    </p>
                                </div>
                                <div className="flex-shrink-0">
                                    <div className="avatar-sm rounded-circle" style={{ backgroundColor: '#e3f2fd' }}>
                                        <span className="avatar-title rounded-circle" style={{ backgroundColor: '#1976d2', fontSize: '1.25rem' }}>
                                            <i className="ri-folder-line" style={{ color: '#ffffff' }}></i>
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="d-flex align-items-end justify-content-between mt-4">
                                <div>
                                    <h4 className="fs-22 fw-semibold ff-secondary mb-2">
                                        {projects.length}
                                    </h4>
                                    <p className="text-muted mb-0">
                                        <span className="badge badge-soft-success me-1">
                                            <i className="ri-arrow-right-up-line align-middle"></i> {activeProjects}
                                        </span>
                                        Active
                                    </p>
                                </div>
                            </div>
                        </CardBody>
                    </Card>
                </Col>

                {/* Total Members */}
                <Col xl={3} md={6}>
                    <Card className="card-animate">
                        <CardBody>
                            <div className="d-flex align-items-center">
                                <div className="flex-grow-1">
                                    <p className="text-uppercase fw-medium text-muted mb-0">
                                        {t('TeamMembers') || 'Team Members'}
                                    </p>
                                </div>
                                <div className="flex-shrink-0">
                                    <div className="avatar-sm rounded-circle" style={{ backgroundColor: '#e0f7fa' }}>
                                        <span className="avatar-title rounded-circle" style={{ backgroundColor: '#00acc1', fontSize: '1.25rem' }}>
                                            <i className="ri-team-line" style={{ color: '#ffffff' }}></i>
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="d-flex align-items-end justify-content-between mt-4">
                                <div>
                                    <h4 className="fs-22 fw-semibold ff-secondary mb-2">
                                        {members.length}
                                    </h4>
                                    <p className="text-muted mb-0">
                                        <span className="badge badge-soft-warning me-1">
                                            <i className="ri-user-star-line align-middle"></i> {members.filter(m => m.owner).length}
                                        </span>
                                        Owners
                                    </p>
                                </div>
                            </div>
                        </CardBody>
                    </Card>
                </Col>

                {/* Active Sprints */}
                <Col xl={3} md={6}>
                    <Card className="card-animate">
                        <CardBody>
                            <div className="d-flex align-items-center">
                                <div className="flex-grow-1">
                                    <p className="text-uppercase fw-medium text-muted mb-0">
                                        Active Sprints
                                    </p>
                                </div>
                                <div className="flex-shrink-0">
                                    <div className="avatar-sm rounded-circle" style={{ backgroundColor: '#e8f5e9' }}>
                                        <span className="avatar-title rounded-circle" style={{ backgroundColor: '#43a047', fontSize: '1.25rem' }}>
                                            <i className="ri-sprint-line" style={{ color: '#ffffff' }}></i>
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="d-flex align-items-end justify-content-between mt-4">
                                <div>
                                    <h4 className="fs-22 fw-semibold ff-secondary mb-2">
                                        {projects.length}
                                    </h4>
                                    <p className="text-muted mb-0">
                                        <span className="badge badge-soft-success me-1">
                                            <i className="ri-time-line align-middle"></i>
                                        </span>
                                        In Progress
                                    </p>
                                </div>
                            </div>
                        </CardBody>
                    </Card>
                </Col>

                {/* Workspace Age */}
                <Col xl={3} md={6}>
                    <Card className="card-animate">
                        <CardBody>
                            <div className="d-flex align-items-center">
                                <div className="flex-grow-1">
                                    <p className="text-uppercase fw-medium text-muted mb-0">
                                        Workspace Age
                                    </p>
                                </div>
                                <div className="flex-shrink-0">
                                    <div className="avatar-sm rounded-circle" style={{ backgroundColor: '#fff3e0' }}>
                                        <span className="avatar-title rounded-circle" style={{ backgroundColor: '#fb8c00', fontSize: '1.25rem' }}>
                                            <i className="ri-calendar-line" style={{ color: '#ffffff' }}></i>
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="d-flex align-items-end justify-content-between mt-4">
                                <div>
                                    <h4 className="fs-22 fw-semibold ff-secondary mb-2">
                                        {workspaceAge}
                                    </h4>
                                    <p className="text-muted mb-0">
                                        <span className="badge badge-soft-info me-1">
                                            <i className="ri-time-line align-middle"></i>
                                        </span>
                                        Days
                                    </p>
                                </div>
                            </div>
                        </CardBody>
                    </Card>
                </Col>
            </Row>

            <Row className="g-4">
                {/* Description Card */}
                <Col lg={8}>
                    <Card>
                        <CardBody>
                            <h5 className="card-title mb-3">
                                <i className="ri-file-text-line me-2" />
                                {t('WorkspaceDescription')}
                            </h5>
                            <p className="text-muted mb-0">
                                {workspace.description || t('NoDescriptionAvailable')}
                            </p>
                        </CardBody>
                    </Card>

                    {/* Projects List */}
                    <Card className="mt-4">
                        <CardBody>
                            <div className="d-flex align-items-center mb-3">
                                <h5 className="card-title mb-0 flex-grow-1">
                                    <i className="ri-folders-line me-2" />
                                    {t('Projects') || 'Projects'}
                                </h5>
                                <span className="badge badge-soft-primary">{projects.length}</span>
                            </div>

                            {projects.length === 0 ? (
                                <div className="text-center py-4">
                                    <i className="ri-folder-open-line text-muted" style={{ fontSize: '3rem' }}></i>
                                    <p className="text-muted mt-3 mb-0">{t('NoProjectsYet') || 'No projects yet'}</p>
                                </div>
                            ) : (
                                <div className="table-responsive">
                                    <table className="table table-hover align-middle table-nowrap mb-0">
                                        <thead className="table-light">
                                            <tr>
                                                <th scope="col">Project Name</th>
                                                <th scope="col">Status</th>
                                                <th scope="col">Created</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {projects.slice(0, 5).map((project) => (
                                                <tr key={project.id}>
                                                    <td>
                                                        <div className="d-flex align-items-center">
                                                            <div 
                                                                className="flex-shrink-0 me-2"
                                                                style={{
                                                                    width: '8px',
                                                                    height: '8px',
                                                                    borderRadius: '50%',
                                                                    backgroundColor: project.color || '#3b82f6'
                                                                }}
                                                            ></div>
                                                            <div className="flex-grow-1">
                                                                <h6 className="mb-0 fw-semibold">{project.name}</h6>
                                                                {project.description && (
                                                                    <p className="text-muted mb-0 small text-truncate" style={{ maxWidth: '300px' }}>
                                                                        {project.description}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td>
                                                        <span className={`badge badge-soft-${
                                                            project.status?.toLowerCase() === 'completed' ? 'success' :
                                                            project.status?.toLowerCase() === 'active' ? 'primary' :
                                                            project.status?.toLowerCase() === 'on-hold' ? 'warning' :
                                                            'secondary'
                                                        }`}>
                                                            {project.status || 'N/A'}
                                                        </span>
                                                    </td>
                                                    <td className="text-muted">
                                                        {new Date(project.createdAt).toLocaleDateString()}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                    {projects.length > 5 && (
                                        <div className="text-center mt-3">
                                            <p className="text-muted mb-0 small">
                                                Showing 5 of {projects.length} projects
                                            </p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </CardBody>
                    </Card>
                </Col>

                {/* Right Column - Workspace Info & Team Members */}
                <Col lg={4}>
                    {/* Workspace Info */}
                    <Card>
                        <CardBody>
                            <h5 className="card-title mb-3">
                                <i className="ri-information-line me-2" />
                                {t('WorkspaceInfo') || 'Workspace Info'}
                            </h5>
                            <div className="table-responsive">
                                <table className="table table-borderless table-sm mb-0">
                                    <tbody>
                                        <tr>
                                            <td className="text-muted">
                                                <i className="ri-calendar-line me-2"></i>Created
                                            </td>
                                            <td className="fw-medium text-end">
                                                {new Date(workspace.createdAt).toLocaleDateString()}
                                            </td>
                                        </tr>
                                        <tr>
                                            <td className="text-muted">
                                                <i className="ri-refresh-line me-2"></i>Updated
                                            </td>
                                            <td className="fw-medium text-end">
                                                {new Date(workspace.updatedAt).toLocaleDateString()}
                                            </td>
                                        </tr>
                                        <tr>
                                            <td className="text-muted">
                                                <i className="ri-key-line me-2"></i>Workspace ID
                                            </td>
                                            <td className="fw-medium text-end">
                                                <code className="text-muted small">{workspace.id.slice(0, 8)}...</code>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </CardBody>
                    </Card>

                    {/* Team Members */}
                    <Card className="mt-4">
                        <CardBody>
                            <div className="d-flex align-items-center mb-3">
                                <h5 className="card-title mb-0 flex-grow-1">
                                    <i className="ri-group-line me-2" />
                                    {t('TeamMembers') || 'Team Members'}
                                </h5>
                                <span className="badge badge-soft-info">{members.length}</span>
                            </div>

                            {members.length === 0 ? (
                                <div className="text-center py-3">
                                    <i className="ri-user-line text-muted" style={{ fontSize: '2rem' }}></i>
                                    <p className="text-muted mt-2 mb-0 small">No members yet</p>
                                </div>
                            ) : (
                                <div className="vstack gap-3">
                                    {members.slice(0, 5).map((member) => (
                                        <div key={member.userId} className="d-flex align-items-center">
                                            <div className="flex-shrink-0">
                                                <div className="avatar-xs">
                                                    <div className="avatar-title rounded-circle bg-soft-primary text-primary">
                                                        {member.userId.charAt(0).toUpperCase()}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex-grow-1 ms-3">
                                                <h6 className="mb-0 fs-14">{member.userId}</h6>
                                                <p className="text-muted mb-0 fs-12">
                                                    {member.role?.name || 'Member'}
                                                    {member.owner && (
                                                        <span className="badge badge-soft-warning ms-1">Owner</span>
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                    {members.length > 5 && (
                                        <div className="text-center">
                                            <p className="text-muted mb-0 small">
                                                +{members.length - 5} more members
                                            </p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </CardBody>
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default OverviewTab;


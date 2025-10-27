import React, { useEffect, useState, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from "react-i18next";
import {
    Col,
    Container,
    Row,
    Card,
    CardHeader,
    CardBody,
    Button,
    Input,
    Pagination,
    PaginationItem,
    PaginationLink,
    UncontrolledDropdown,
    DropdownToggle,
    DropdownMenu,
    DropdownItem,
    Spinner
} from "reactstrap";
import BreadCrumb from "../../Components/Common/BreadCrumb";
import TableContainer from "../../Components/Common/TableContainer";
import Loader from "../../Components/Common/Loader";
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { getWorkspacesByCompanyIdParams, Workspace, Page } from "../../apiCaller/workspaces";
import AddEditWorkspaceModal from "./AddEditWorkspaceModal";
import ConfirmDeleteWorkspaceModal from "./ConfirmDeleteWorkspaceModal";

const WorkspaceList = () => {
    const { t } = useTranslation();
    const { companyId } = useParams<{ companyId: string }>();
    const queryClient = useQueryClient();

    const [page, setPage] = useState(0);
    const [searchQuery, setSearchQuery] = useState('');
    // Modals state
    const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
    const [editingWorkspace, setEditingWorkspace] = useState<Workspace | null>(null);

    //delete modal
    const [deleteModal, setDeleteModal] = useState<boolean>(false);
    const [workspace, setWorkspace] = useState<Workspace | null>(null);

    const onClickDelete = (workspace: Workspace) => {
        setWorkspace(workspace);
        setDeleteModal(true);
    };

    const handleDeleteWorkspace = () => {
        if (workspace) {
            //TODO: call api delete
            setDeleteModal(false);
        }
    };


    const {
        data: workspaces = [],
        isLoading,
        isError,
    } = useQuery<Page<Workspace>>({
        queryKey: ['workspaces', companyId, page, searchQuery],
        queryFn: () => getWorkspacesByCompanyIdParams({
            companyId,
            page: page,
            size: 10,
            q: searchQuery || undefined
        }),
        enabled: !!companyId,
    });

    const columns = useMemo(
        () => [
            {
                Header: t("WorkspaceNameCol"),
                accessor: "name",
                filterable: false,
                Cell: (cell: any) => {
                    return <Link to={`/companies/${companyId}/workspaces/${cell.row.original.id}`}
                                 className="fw-medium link-primary">{cell.value}</Link>
                },
            },
            {
                Header: t("WorkspaceDescriptionCol"),
                accessor: "description",
                filterable: false,
            },
            {
                Header: t("WorkspaceCreatedAtCol"),
                accessor: "createdAt",
                filterable: false,
                Cell: (cell: any) => {
                    return new Date(cell.value).toLocaleDateString();
                }
            },
            {
                Header: t("WorkspaceActionCol"),
                Cell: (cellProps: any) => {
                    const workspace = cellProps.row.original;
                    return (
                        <UncontrolledDropdown>
                            <DropdownToggle
                                href="#"
                                className="btn btn-soft-secondary btn-sm"
                                tag="button"
                            >
                                <i className="ri-more-fill"/>
                            </DropdownToggle>
                            <DropdownMenu className="dropdown-menu-end">
                                <DropdownItem tag={Link} to={`/companies/${companyId}/workspaces/${workspace.id}`}>
                                    <i className="ri-eye-fill align-bottom me-2 text-muted"/>
                                    {t("WorkspaceViewDetailsTooltip")}
                                </DropdownItem>
                                <DropdownItem
                                    className="edit-item-btn"
                                    onClick={() => handleEditClick(workspace)}
                                >
                                    <i className="ri-pencil-fill align-bottom me-2 text-muted"/>
                                    {t("WorkspaceEditTooltip")}
                                </DropdownItem>
                                <DropdownItem
                                    className="remove-item-btn"
                                    onClick={() => onClickDelete(workspace)}
                                >
                                    <i className="ri-delete-bin-fill align-bottom me-2 text-muted"/>
                                    {t("WorkspaceDeleteTooltip")}
                                </DropdownItem>
                            </DropdownMenu>
                        </UncontrolledDropdown>
                    );
                },
            },
        ],
        [companyId, t]
    );

    const paginationData = useMemo(() => {
        if (isLoading || isError || !workspaces) {
            return { totalPages: 0, totalElements: 0 };
        }
        // @ts-ignore
        return { totalPages: workspaces.totalPages, totalElements: workspaces.totalElements };
        // @ts-ignore
    }, [isLoading, isError, workspaces]);


    if (isError) {
        toast.error(t("WorkspaceFailedToLoad"));
    }

    const handleEditClick = (workspace: Workspace) => {
        setEditingWorkspace(workspace);
        setIsEditModalOpen(true);
    };

    const handleAddClick = () => {
        setEditingWorkspace(null);
        setIsEditModalOpen(true);
    };

    document.title = t("WorkspaceTitle") + " | Velzon - React Admin & Dashboard Template";
    return (
        <React.Fragment>
            <div className="page-content">
                <Container fluid>
                    <BreadCrumb title={t("WorkspaceTitle")} pageTitle={t("WorkspaceManagement")} />
                    <Row>
                        <Col lg={12}>
                            <Card id="workspacelist">
                                <CardHeader className="card-header border-0">
                                    <div className="d-flex align-items-center">
                                        <h5 className="card-title mb-0 flex-grow-1">{t("WorkspaceTitle")}</h5>
                                        <div className="flex-shrink-0">
                                            <div className="d-flex gap-2 flex-wrap">
                                                <button className="btn btn-primary add-btn" onClick={handleAddClick}>
                                                    <i className="ri-add-fill me-1 align-bottom"></i> {t("WorkspaceAddBtn")}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardBody className="pt-0">
                                    <div>
                                        {
                                            !isLoading && !isError && workspaces && workspaces.content && workspaces.content.length > 0 ? (
                                                <TableContainer
                                                    columns={columns}
                                                    data={(workspaces.content || [])}
                                                    isGlobalFilter={false}
                                                    isAddUserList={false}
                                                    customPageSize={10}
                                                    divClass="table-responsive table-card mb-2 mt-0"
                                                    tableClass="align-middle table-nowrap"
                                                    theadClass="table-light"
                                                    handleOrderClick={() => {
                                                    }}
                                                    isProjectListFilter={false}
                                                    // ----
                                                    isServerSidePagination={true}
                                                    pageCount={paginationData.totalPages}
                                                    currentPage={page}
                                                    onPageChange={setPage}
                                                    searchQuery={searchQuery}
                                                    onSearch={setSearchQuery}
                                                    // search placeholder
                                                    searchPlaceholder={t('WorkspaceSearchPlaceholder')}
                                                />
                                            ) : (
                                                <div className="text-center mt-5">
                                                    {isLoading ? (
                                                        <Spinner animation="border" role="status">
                                                            <span className="visually-hidden">Loading...</span>
                                                        </Spinner>
                                                    ) : (
                                                        <h5>{t("WorkspaceNoWorkspacesFound")}</h5>
                                                    )}
                                                </div>
                                            )
                                        }

                                    </div>

                                </CardBody>
                            </Card>
                        </Col>
                    </Row>

                </Container>
            </div>
            <AddEditWorkspaceModal
                workspace={editingWorkspace}
                isOpen={isEditModalOpen}
                toggle={() => setIsEditModalOpen(false)}
            />
            {workspace && <ConfirmDeleteWorkspaceModal
                isOpen={deleteModal}
                onClose={() => setDeleteModal(false)}
                workspace={workspace}
            />}
        </React.Fragment>
    );
};

export default WorkspaceList;

import React, {useState} from 'react';
import {Table, TableHeader} from '@app/components/table/Table.tsx';
import {useAction, useEntityList} from '@framework/state';
import {OrganisationUnitListEntity} from '@modules/organisation/entities/OrganisationUnitListEntity.ts';
import {OrganisationUnitRow} from "@modules/organisation/components/OrganisationUnit/OrganisationUnitRow.tsx";
import {Pagination} from "@app/components/table/Pagination.tsx";
import {ContentHeader, ContentHeaderTitle, ContentHeaderSubtitle} from '@modules/main/content-header';
import {Card, Button} from "react-bootstrap";
import {
  OrganisationUnitFormModal,
  OrganisationUnitFormValues
} from "@modules/organisation/components/OrganisationUnit/OrganisationUnitFormModal.tsx";
import {SaveOrganisationUnit} from "@modules/organisation/actions/SaveOrganisationUnit.ts";
import i18n from '@app/utils/i18n';

const PAGE_SIZE = 15;

const OrganisationUnitList = () => {
  const [showModal, setShowModal] = useState(false);
  const [editingUnit, setEditingUnit] = useState<any | null>(null);
  const saveOrganisationUnitAction = useAction(SaveOrganisationUnit);

  const unitsEntity = useEntityList(OrganisationUnitListEntity(''), {
    fetchOnMount: true,
    pageSize: PAGE_SIZE
  });

  const headers = ['SN', 'ID', 'Name', 'Code', 'Level', 'Type', 'Parent', ''];

  const onPageChange = (newPage: number) => {
    unitsEntity.fetchPageAsync(newPage)
  }

  const handleAddClick = () => {
    setEditingUnit(null);
    setShowModal(true);
  };

  const handleSave = async (values: OrganisationUnitFormValues) => {
    await saveOrganisationUnitAction.execute(values, editingUnit?.id).then(() => {
      unitsEntity.fetchPageAsync(unitsEntity.meta?.currentPage ?? 1);
    });
  };

  const handleEditUnit = (unit: any) => {
    setEditingUnit(unit);
    setShowModal(true);
  };

  const offset = ((unitsEntity.meta?.currentPage ?? 1) - 1) * PAGE_SIZE;

  const rows = unitsEntity.items.map((row, index) => (
    <OrganisationUnitRow
      key={row.id}
      index={offset + index + 1}
      unit={row}
      onDeleted={() => unitsEntity.fetchPageAsync(unitsEntity.meta?.currentPage ?? 1)}
      onEdit={handleEditUnit}
    />
  ));

  return (
    <>
      <div className="main-container ml-2">
        <ContentHeader>
          <ContentHeaderTitle icon="fa-building">{i18n.t('Organisation Units')}</ContentHeaderTitle>
          <ContentHeaderSubtitle>{i18n.t('Browse and manage all organisation units')}</ContentHeaderSubtitle>
        </ContentHeader>
        <Card title={i18n.t('Search Organisation Units')} className="mb-3 card-maroon card-outline">
          <Card.Header className="bg-light d-flex justify-content-between align-items-center">
            <h3 className="card-title text-maroon mb-0">
              <i className="fas fa-lg fa-file-signature mr-1"></i>
              List of organisation units
            </h3>
          </Card.Header>
          <Card.Body>
            <Button variant="outline-success" onClick={handleAddClick} className="fa-pull-right mb-3 text-danger">
              <i className="fa fa-plus-circle mr-1"/> Add Organisation Unit
            </Button>
            <div className="clearfix"></div>
            <Table rows={rows} loading={unitsEntity.isLoading}>
              {headers.map((header, id) => (
                <TableHeader key={`${header}-${id}`}>{i18n.t(header)}</TableHeader>
              ))}
            </Table>
          </Card.Body>
          <Card.Footer>
            {unitsEntity.meta && <Pagination meta={unitsEntity.meta} onPageChange={onPageChange}/>}
          </Card.Footer>
        </Card>
      </div>

      <OrganisationUnitFormModal
        show={showModal}
        unit={editingUnit}
        onHide={() => setShowModal(false)}
        onSave={handleSave}
      />
    </>
  );
};

export default OrganisationUnitList;

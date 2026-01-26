import React, {useEffect} from 'react';
import {Modal, Button, Form} from 'react-bootstrap';
import {useFormik} from 'formik';
import * as Yup from 'yup';
import Select, {SingleValue} from 'react-select';
import {OrganisationUnit, OrganisationUnitPayload} from '@modules/organisation/models/OrganisationUnit.ts';
import {useEntityList} from '@framework/state';
import {OrganisationUnitListEntity} from '@modules/organisation/entities/OrganisationUnitListEntity.ts';
import {ApiError} from '@framework/api/errors';
import {mapApiValidationErrorsToFormik} from '@framework/api/mapValidationErrorsToFormik';
import i18n from '@app/utils/i18n';

export type OrganisationUnitFormValues = OrganisationUnitPayload;

export type OrganisationUnitFormModalProps = {
  show: boolean;
  unit: OrganisationUnit | null;
  onHide: () => void;
  onSave: (values: OrganisationUnitFormValues) => Promise<void> | void;
};

const validationSchema = Yup.object<OrganisationUnitFormValues>({
  name: Yup.string().required(i18n.t('Name is required')),
  code: Yup.string().required(i18n.t('Code is required')),
  type: Yup.string().required(i18n.t('Type is required')),
  parent_id: Yup.mixed().nullable(),
  level: Yup.number()
    .typeError(i18n.t('Level must be a number'))
    .integer(i18n.t('Level must be an integer'))
    .min(0, i18n.t('Level cannot be negative'))
    .nullable(),
});

type ParentOption = { value: string; label: string };

const buildParentOptions = (units: OrganisationUnit[]): ParentOption[] =>
  units.map((ou) => ({
    value: ou.id,
    label: `${ou.name} (${ou.code})`,
  }));

export const OrganisationUnitFormModal = (props: OrganisationUnitFormModalProps) => {
  const {show, onHide, unit, onSave} = props;
  const isEdit = Boolean(unit);

  const formik = useFormik<OrganisationUnitFormValues>({
    initialValues: {
      name: unit?.name ?? '',
      code: unit?.code ?? '',
      type: unit?.type ?? '',
      parent_id: unit?.parent_id ?? null,
      level: unit?.level ?? null,
    },
    enableReinitialize: true,
    validationSchema,
    onSubmit: async (values, {setSubmitting, setErrors}) => {
      try {
        await onSave(values);
        onHide();
      } catch (error) {
        const fieldErrors = mapApiValidationErrorsToFormik(error);

        if (Object.keys(fieldErrors).length > 0) {
          setErrors(fieldErrors);
        } else {
          const apiError = error as ApiError;
          if (apiError.humanReadableMessage) {
            setErrors({name: apiError.humanReadableMessage});
          }
        }
      } finally {
        setSubmitting(false);
      }
    },
  });

  const parentUnitsEntity = useEntityList(OrganisationUnitListEntity());
  const parentOptions = buildParentOptions(parentUnitsEntity.items ?? []);

  const selectedParent =
    parentOptions.find((opt) => opt.value === (formik.values.parent_id ?? '')) ?? null;

  const handleParentChange = (option: SingleValue<ParentOption>) => {
    formik.setFieldValue('parent_id', option?.value ?? null);
  };

  useEffect(() => {
    if (!show) {
      formik.resetForm();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show]);

  const ModalHeader: any = Modal.Header;

  return (
    <Modal show={show} onHide={onHide} size="lg" centered>
      <Form noValidate onSubmit={formik.handleSubmit}>
        <ModalHeader closeButton>
          <Modal.Title className="text-success">
            <i className="fa fa-building mr-2 text-danger"/>
            {isEdit ? i18n.t('Edit Organisation Unit') : i18n.t('Add Organisation Unit')}
          </Modal.Title>
        </ModalHeader>

        <Modal.Body>
          {/* Name */}
          <Form.Group controlId="ou-name" className="mb-3">
            <Form.Label>
              {i18n.t('Name')} <span className="text-danger">*</span>
            </Form.Label>
            <Form.Control
              type="text"
              name="name"
              placeholder={i18n.t('Enter organisation unit name')}
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              isInvalid={formik.touched.name && !!formik.errors.name}
            />
            <Form.Control.Feedback type="invalid">
              {formik.errors.name}
            </Form.Control.Feedback>
          </Form.Group>

          {/* Code */}
          <Form.Group controlId="ou-code" className="mb-3">
            <Form.Label>
              {i18n.t('Code')} <span className="text-danger">*</span>
            </Form.Label>
            <Form.Control
              type="text"
              name="code"
              placeholder={i18n.t('Enter organisation unit code')}
              value={formik.values.code}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              isInvalid={formik.touched.code && !!formik.errors.code}
            />
            <Form.Control.Feedback type="invalid">
              {formik.errors.code}
            </Form.Control.Feedback>
          </Form.Group>

          {/* Type */}
          <Form.Group controlId="ou-type" className="mb-3">
            <Form.Label>
              {i18n.t('Type')} <span className="text-danger">*</span>
            </Form.Label>
            <Form.Control
              as="select"
              name="type"
              value={formik.values.type}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              isInvalid={formik.touched.type && !!formik.errors.type}
            >
              <option value="">{i18n.t('Select type')}</option>
              <option value="department">Department</option>
              <option value="division">Division</option>
              <option value="unit">Unit</option>
            </Form.Control>
            <Form.Control.Feedback type="invalid">
              {formik.errors.type}
            </Form.Control.Feedback>
          </Form.Group>

          {/* Level */}
          <Form.Group controlId="ou-level" className="mb-3">
            <Form.Label>{i18n.t('Level')}</Form.Label>
            <Form.Control
              type="number"
              name="level"
              placeholder={i18n.t('Enter level')}
              value={formik.values.level ?? ''}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              isInvalid={formik.touched.level && !!formik.errors.level}
            />
            <Form.Control.Feedback type="invalid">
              {formik.errors.level}
            </Form.Control.Feedback>
          </Form.Group>

          {/* Parent Organisation Unit */}
          <Form.Group controlId="ou-parent" className="mb-3">
            <Form.Label>{i18n.t('Parent Organisation Unit')}</Form.Label>
            <Select
              classNamePrefix="react-select"
              placeholder={i18n.t('Select parent organisation unit')}
              isClearable
              options={parentOptions}
              value={selectedParent}
              onChange={handleParentChange}
            />
            <Form.Text className="text-muted">
              {i18n.t('Choose an existing organisation unit as the parent (optional).')}
            </Form.Text>
          </Form.Group>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onHide} className="text-danger">
            <i className="fa fa-ban mr-2"/>
            {i18n.t('Cancel')}
          </Button>

          <Button variant="outline-success" type="submit" disabled={formik.isSubmitting}>
            <i className="fa fa-database mr-2"/>
            {isEdit ? i18n.t('Save Changes') : i18n.t('Create')}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

import {OrganisationUnit} from "@modules/organisation/models/OrganisationUnit.ts";
import {useNavigate} from "react-router-dom";
import {useAction} from "@framework/state";
import {DeleteOrganisationUnit} from "@modules/organisation/actions/DeleteOrganisationUnit.ts";
import ButtonGroupDropdown, {ButtonAction} from "@app/components/button-group-dropdown/ButtonGroupDropdown.tsx";
import ConfirmAlert from "@app/components/confirm-alert/ConfirmAlert.tsx";
import {UuidText} from "@app/components/UuidText.tsx";
import i18n from '@app/utils/i18n';

type OrganisationUnitRowProps = {
  unit: OrganisationUnit;
  index: number;
  /** Optional callback invoked after a successful delete so parent can refresh state */
  onDeleted?: () => void;
  /** Optional callback to trigger edit in the parent (e.g., open modal) */
  onEdit?: (unit: OrganisationUnit) => void;
};

export const OrganisationUnitRow = ({unit, index, onDeleted, onEdit}: OrganisationUnitRowProps) => {
  const navigate = useNavigate();
  const deleteAction = useAction(DeleteOrganisationUnit);

  const deleteOrganisationUnit = async () => {
    const result = await ConfirmAlert(
      i18n.t("Delete Organisation Unit"),
      i18n.t(`Are you sure you want to delete [${unit.name}] organisation unit? This action cannot be undone.`)
    );

    if (result) {
      await deleteAction.execute(unit.id);
      if (onDeleted) {
        onDeleted();
      }
    }
  };

  const actions: ButtonAction[] = [
    {
      label: i18n.t('Edit Unit'),
      icon: "fa fa-edit text-default",
      url: "edit", // identifier, not real URL
      className: "",
    },
    {
      divider: true,
    },
    {
      label: i18n.t('Delete Unit'),
      icon: "fa fa-trash text-danger",
      type: "delete",
      url: "delete", // identifier
    },
  ];

  const handleEdit = () => {
    if (onEdit) {
      onEdit(unit);
    } else {
      navigate(`/organisation-units/${unit.id}/edit`);
    }
  };

  const handleDelete = () => void deleteOrganisationUnit();

  const handleActionClick = (action: ButtonAction) => {
    switch (action.url) {
      case "edit":
        handleEdit();
        break;
      case "delete":
        handleDelete();
        break;
      default:
        if (action.url) {
          navigate(action.url);
        }
    }
  };

  return (
    <tr>
      <td>#{index}</td>
      <td><UuidText uuid={unit.id} /></td>
      <td>{unit.name}</td>
      <td>{unit.code}</td>
      <td>{unit.level}</td>
      <td><label className="badge badge-success">{unit.type}</label></td>
      <td>{unit.parent?.name ?? 'NA'}</td>
      <td>
        <ButtonGroupDropdown
          actions={actions}
          onActionClick={(action) => handleActionClick(action)}
        />
      </td>
    </tr>
  );
};
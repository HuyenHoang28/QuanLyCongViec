import { useState } from 'react';
import { Avatar, Badge, Button, Card, ErrorState, Input, Modal, Select, useToast } from '../../components/ui';
import { useCurrentUser } from '../auth/useAuth.js';
import {
  useAddMember,
  useLeaveProject,
  useMembers,
  useRemoveMember,
  useUpdateMemberRole,
} from './useMembers.js';
import { isOwner } from './useProjects.js';

const ROLE_OPTIONS = [
  { value: 'member', label: 'Thành viên' },
  { value: 'owner', label: 'Chủ dự án' },
];

function AddMemberModal({ projectId, open, onClose }) {
  const addMutation = useAddMember(projectId);
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('member');
  const [emailError, setEmailError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    const value = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(value)) {
      setEmailError('Vui lòng nhập email hợp lệ');
      return;
    }
    setEmailError('');
    addMutation.mutate(
      { email: value, role },
      {
        onSuccess: (member) => {
          showToast(`Đã thêm ${member.user.full_name}`, { variant: 'success' });
          onClose();
        },
      },
    );
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Thêm thành viên"
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Huỷ
          </Button>
          <Button type="submit" form="add-member-form" loading={addMutation.isPending}>
            Thêm
          </Button>
        </>
      }
    >
      <form id="add-member-form" onSubmit={handleSubmit} noValidate className="space-y-4">
        {addMutation.isError && (
          <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-sm text-danger">
            {addMutation.error.message}
          </p>
        )}
        <Input
          id="memberEmail"
          type="email"
          label="Email"
          placeholder="ban@vidu.vn"
          hint="Người này phải đã có tài khoản."
          value={email}
          autoFocus
          onChange={(event) => setEmail(event.target.value)}
          error={emailError}
        />
        <Select
          id="memberRole"
          label="Vai trò"
          options={ROLE_OPTIONS}
          value={role}
          onChange={(event) => setRole(event.target.value)}
        />
      </form>
    </Modal>
  );
}

// confirm: { type: 'remove' | 'leave', member }
function ConfirmRemoveModal({ projectId, confirm, onClose, onLeft }) {
  const removeMutation = useRemoveMember(projectId);
  const leaveMutation = useLeaveProject(projectId);
  const leaving = confirm?.type === 'leave';
  const mutation = leaving ? leaveMutation : removeMutation;

  function handleConfirm() {
    mutation.mutate(confirm.member.user.id, {
      onSuccess: () => {
        onClose();
        if (leaving) onLeft?.();
      },
    });
  }

  return (
    <Modal
      open={Boolean(confirm)}
      onClose={onClose}
      title={leaving ? 'Rời dự án' : 'Xoá thành viên'}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Huỷ
          </Button>
          <Button variant="danger" onClick={handleConfirm} loading={mutation.isPending}>
            {leaving ? 'Rời dự án' : 'Xoá'}
          </Button>
        </>
      }
    >
      <p className="text-sm">
        {leaving ? (
          'Bạn sẽ không xem được dự án này nữa cho đến khi được thêm lại.'
        ) : (
          <>
            Xoá <strong className="break-words">{confirm?.member.user.full_name}</strong> khỏi dự
            án? Các task đang giao cho người này sẽ chuyển về chưa giao.
          </>
        )}
      </p>
      {mutation.isError && (
        <p role="alert" className="mt-3 rounded-md bg-danger-soft px-3 py-2 text-sm text-danger">
          {mutation.error.message}
        </p>
      )}
    </Modal>
  );
}

function MemberRow({ member, me, canManage, onRemove, onLeave, onChangeRole, changingRole }) {
  const isMe = member.user.id === me?.id;

  return (
    <li className="flex flex-wrap items-center gap-3 py-3">
      <Avatar name={member.user.full_name} size="md" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">
          {member.user.full_name}
          {isMe && <span className="font-normal text-muted"> (bạn)</span>}
        </p>
        <p className="truncate text-xs text-muted">{member.user.email}</p>
      </div>
      {canManage ? (
        <Select
          id={`role-${member.user.id}`}
          aria-label={`Vai trò của ${member.user.full_name}`}
          options={ROLE_OPTIONS}
          value={member.role}
          disabled={changingRole}
          onChange={(event) => onChangeRole(member.user.id, event.target.value)}
          className="py-1.5 text-sm"
        />
      ) : (
        <Badge variant={member.role === 'owner' ? 'primary' : 'neutral'}>
          {member.role === 'owner' ? 'Chủ dự án' : 'Thành viên'}
        </Badge>
      )}
      {isMe ? (
        <Button variant="ghost" size="sm" onClick={() => onLeave(member)}>
          Rời
        </Button>
      ) : (
        canManage && (
          <Button
            variant="ghost"
            size="sm"
            className="text-danger"
            onClick={() => onRemove(member)}
            aria-label={`Xoá ${member.user.full_name}`}
          >
            Xoá
          </Button>
        )
      )}
    </li>
  );
}

export default function MembersPanel({ project, onLeft }) {
  const { data: me } = useCurrentUser();
  const { data: members, isPending, isError, error, refetch } = useMembers(project.id);
  const roleMutation = useUpdateMemberRole(project.id);
  const { showToast } = useToast();
  const [adding, setAdding] = useState(false);
  const [addKey, setAddKey] = useState(0);
  const [confirm, setConfirm] = useState(null);
  const canManage = isOwner(project);

  // Lỗi đổi vai trò (ví dụ hạ owner cuối cùng) báo qua toast; Select vẫn giữ giá trị từ server.
  function changeRole(userId, role) {
    roleMutation.mutate(
      { userId, role },
      { onError: (err) => showToast(err.message, { variant: 'danger' }) },
    );
  }

  let content;
  if (isPending) {
    content = (
      <div className="space-y-3 py-2" role="status" aria-label="Đang tải">
        {[0, 1].map((i) => (
          <div key={i} className="h-10 animate-pulse rounded bg-muted/15" />
        ))}
      </div>
    );
  } else if (isError) {
    content = <ErrorState message={error.message} onRetry={() => refetch()} />;
  } else {
    content = (
      <ul className="divide-y divide-border">
        {members.map((member) => (
          <MemberRow
            key={member.user.id}
            member={member}
            me={me}
            canManage={canManage}
            onChangeRole={changeRole}
            changingRole={roleMutation.isPending && roleMutation.variables?.userId === member.user.id}
            onRemove={(m) => setConfirm({ type: 'remove', member: m })}
            onLeave={(m) => setConfirm({ type: 'leave', member: m })}
          />
        ))}
      </ul>
    );
  }

  return (
    <Card
      padding="sm"
      header={
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-semibold">
            Thành viên{members ? ` (${members.length})` : ''}
          </h2>
          {canManage && (
            <Button
              size="sm"
              onClick={() => {
                setAddKey((k) => k + 1);
                setAdding(true);
              }}
            >
              + Thêm
            </Button>
          )}
        </div>
      }
    >
      {content}
      <AddMemberModal
        key={addKey}
        projectId={project.id}
        open={adding}
        onClose={() => setAdding(false)}
      />
      <ConfirmRemoveModal
        key={confirm ? `${confirm.type}-${confirm.member.user.id}` : 'none'}
        projectId={project.id}
        confirm={confirm}
        onClose={() => setConfirm(null)}
        onLeft={onLeft}
      />
    </Card>
  );
}

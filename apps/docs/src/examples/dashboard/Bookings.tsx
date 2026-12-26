import React, { useEffect, useMemo, useState } from 'react';
import { Button } from '../../../../../packages/components/src/Button';
import { Card, CardBody } from '../../../../../packages/components/src/Card';
import { DataTable, type DataTableColumn } from '../../../../../packages/components/src/DataTable';
import { EmptyState } from '../../../../../packages/components/src/EmptyState';
import { Inline } from '../../../../../packages/components/src/Inline';
import { SegmentedControl } from '../../../../../packages/components/src/SegmentedControl';
import { Stack } from '../../../../../packages/components/src/Stack';
import { formatDay, formatPrice } from '../travel/format';
import type { Booking, BookingStatus } from './data';
import { StatusTag } from './StatusTag';

type Group = 'coming' | 'new' | 'past' | 'all';
const groups: Record<Group, BookingStatus[]> = {
  coming: ['New', 'Confirmed', 'Staying'],
  new: ['New'],
  past: ['Past', 'Canceled'],
  all: ['New', 'Confirmed', 'Staying', 'Past', 'Canceled'],
};

export interface BookingsProps {
  bookings: Booking[];
  onOpen: (booking: Booking) => void;
  onAnswerMany: (bookings: Booking[], status: 'Confirmed' | 'Canceled') => void;
}

export function Bookings({ bookings, onOpen, onAnswerMany }: BookingsProps) {
  const [group, setGroup] = useState<Group>('coming');
  const [isLoading, setIsLoading] = useState(true);

  /* Rows from a server take a moment, so these do too. */
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const rows = useMemo(() => bookings.filter(({ status }) => groups[group].includes(status)), [bookings, group]);
  const count = bookings.filter(({ status }) => status === 'New').length;

  const columns: DataTableColumn<Booking>[] = [
    { key: 'guest', title: 'Guest', sortable: true, isRowHeader: true, isSearchable: true, minWidth: '9rem' },
    { key: 'stayName', title: 'Stay', type: 'category', sortable: true, isFilterable: true, isSearchable: true, minWidth: '9rem' },
    { key: 'start', title: 'Check-in', type: 'date', sortable: true, isFilterable: true, minWidth: '8rem', render: (value: Date) => formatDay(value) },
    { key: 'nights', title: 'Nights', type: 'number', sortable: true, align: 'end' },
    { key: 'total', title: 'Price', type: 'number', sortable: true, isFilterable: true, align: 'end', render: (value: number) => formatPrice(value) },
    { key: 'status', title: 'Status', type: 'category', isFilterable: true, minWidth: '8rem', render: (value: BookingStatus) => <StatusTag status={value} /> },
  ];

  return (
    <Stack gap="spacing-component-lg">
      <Inline>
        <SegmentedControl
          aria-label="Which bookings"
          size="compact"
          activeId={group}
          onChange={(id: string) => setGroup(id as Group)}
          options={[
            { id: 'coming', label: 'Upcoming' },
            { id: 'new', label: `Requests (${count})` },
            { id: 'past', label: 'Past' },
            { id: 'all', label: 'All' },
          ]}
        />
      </Inline>
      <Card>
        <CardBody>
          <DataTable
            key={group}
            aria-label="Bookings"
            columns={columns}
            data={rows}
            sortable
            isSearchable
            isSelectable={group === 'new'}
            loading={isLoading}
            loadingRows={8}
            defaultSort={{ key: 'start', direction: group === 'past' ? 'desc' : 'asc' }}
            defaultPageSize={10}
            pageSizeOptions={[10, 25, 50]}
            renderBulkActions={({ selectedRows, clearSelection }) => (
              <>
                {(['Confirmed', 'Canceled'] as const).map((status) => (
                  <Button
                    key={status}
                    kind={status === 'Confirmed' ? 'primary' : 'secondary'}
                    size="compact"
                    onClick={() => {
                      onAnswerMany(selectedRows, status);
                      clearSelection();
                    }}
                  >
                    {status === 'Confirmed' ? 'Accept' : 'Decline'}
                  </Button>
                ))}
              </>
            )}
            renderRowActions={(booking: Booking) => (
              <Button kind="tertiary" size="compact" aria-label={`Open the booking of ${booking.guest}`} onClick={() => onOpen(booking)}>
                Open
              </Button>
            )}
            emptyState={
              group === 'new' ? (
                <EmptyState kind="allDone" level={2} title="No requests" description="You answered everybody." />
              ) : (
                <EmptyState kind="notFound" level={2} title="No bookings found" description="Remove a filter, or search for another guest." />
              )
            }
          />
        </CardBody>
      </Card>
    </Stack>
  );
}

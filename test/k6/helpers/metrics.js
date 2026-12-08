import { Counter, Rate, Trend } from 'k6/metrics';

export const applicationErrors =
    new Rate('application_errors');

export const applicationErrorCount =
    new Counter('application_error_count');

export const endpointDuration =
    new Trend('endpoint_duration', true);

export const clientErrors =
    new Rate('client_errors');

export const transportErrors =
    new Rate('transport_errors');

export function registrarMetricas(response, endpoint) {

    const tags = { endpoint };

    const isApplicationError =
        response.status >= 500 && response.status <= 599;

    const isClientError =
        response.status >= 400 && response.status <= 499;

    const isTransportError =
        response.status === 0;

    applicationErrors.add(isApplicationError, tags);

    applicationErrorCount.add(
        isApplicationError ? 1 : 0,
        tags
    );

    clientErrors.add(isClientError, tags);

    transportErrors.add(isTransportError, tags);

    endpointDuration.add(
        response.timings.duration,
        tags
    );
}
import { ApolloClient, InMemoryCache } from "@apollo/client";

const graphqlUrl =
  import.meta.env.VITE_GRAPHQL_URL ?? "/api/v1/graphql";

export const apolloClient = new ApolloClient({
  uri: graphqlUrl,
  cache: new InMemoryCache(),
});

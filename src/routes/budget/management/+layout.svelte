<script>
let{ children } = $props();
</script>
<div class="green-bg">
{@render children()}
</div>

<style>.green-bg {
    background: #81c784;
    min-height: 100vh;
}
</style>